import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';

const PROTO_PATH = './proto/chat.proto';
const packageDefinition = protoLoader.loadSync(
  PROTO_PATH,
  { keepCase: true, longs: String, enums: String, defaults: true, oneofs: true }
);
const protoDescriptor = grpc.loadPackageDefinition(packageDefinition) as any;
const chat = protoDescriptor.chat;

const CHAT_CLIENT = new chat.ChatService('localhost:50051', grpc.credentials.createInsecure());

// Fungsi untuk berinteraksi dengan ChatService
function startChatSession() {
  const call = CHAT_CLIENT.Chat();

  call.on('data', (message: { user: string, content: string }) => {
    console.log(`[Client received from ${message.user}]: ${message.content}`);
  });

  call.on('end', () => {
    console.log('Server stream ended.');
  });

  const messages = [
    { user: 'ClientA', content: 'Hello!' },
    { user: 'ClientA', content: 'How are you?' },
  ];

  messages.forEach(msg => {
    console.log(`[Client sending]: ${msg.content}`);
    call.write(msg);
  });

  call.end();
}

function serverListener() {
  const call = CHAT_CLIENT.Notify({});

  call.on('data', (message: { user: string, content: string }) => {
    console.log(`[Notification from ${message.user}]: ${message.content}`);
  });

  call.on('end', () => {
    console.log('Server stream has ended.');
  });
}


function main() {
  console.log('--- Starting Client ---');
  // startChatSession();
  startChatSession();
  serverListener();
}

main();