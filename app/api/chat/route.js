import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { createThread, saveMessage, getMessages } from '../../../lib/db.js';
import { streamOllamaResponse } from '../../../lib/ollama.js';
import { conversationContext } from '../../../lib/langchain.js';

export async function GET(request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const threadId = searchParams.get('threadId');

    if (!threadId) {
      return NextResponse.json({ error: 'Thread ID required' }, { status: 400 });
    }

    const messages = await getMessages(threadId);
    return NextResponse.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { threadId, message, messages } = await request.json();
    
    console.log('=== Chat API Start ===');
    console.log('User:', userId);
    console.log('Thread:', threadId);
    console.log('Message:', message);
    console.log('History length:', messages?.length || 0);

    let currentThreadId = threadId;
    
    // Create new thread if needed
    if (!currentThreadId) {
      console.log('Creating new thread...');
      const title = conversationContext.generateThreadTitle({ content: message });
      const newThread = await createThread(userId, title);
      currentThreadId = newThread.id;
      console.log('New thread created:', currentThreadId);
    }

    // Save user message
    console.log('Saving user message...');
    await saveMessage(currentThreadId, 'user', message);
    console.log('User message saved');

    // Prepare context with conversation history
    const formattedMessages = conversationContext.formatMessages([
      ...messages,
      { role: 'user', content: message }
    ]);
    const messagesWithSystem = conversationContext.addSystemPrompt(formattedMessages);
    
    console.log('Calling Ollama with', messagesWithSystem.length, 'messages');

    // Stream response
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        // Send thread ID first
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ threadId: currentThreadId })}\n\n`)
        );

        let fullResponse = '';

        try {
          console.log('Starting Ollama stream...');
          await streamOllamaResponse(messagesWithSystem, (token) => {
            fullResponse += token;
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ content: token })}\n\n`)
            );
          });

          console.log('Ollama response complete, length:', fullResponse.length);

          // Save assistant message
          await saveMessage(currentThreadId, 'assistant', fullResponse);
          console.log('Assistant message saved');

          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (error) {
          console.error('Streaming error:', error);
          console.error('Error stack:', error.stack);
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: error.message })}\n\n`)
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('=== Chat API Error ===');
    console.error('Error:', error);
    console.error('Message:', error.message);
    console.error('Stack:', error.stack);
    return NextResponse.json({ 
      error: 'Failed to process message',
      details: error.message 
    }, { status: 500 });
  }
}
