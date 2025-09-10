import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';

// Load the proto file
const PROTO_PATH = './proto/chat.proto';  
const packageDefinition = protoLoader.loadSync(
  PROTO_PATH,
  {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true
  });
const protoDescriptor = grpc.loadPackageDefinition(packageDefinition) as any;
const chat = protoDescriptor.chat;

function chatHandler(call: grpc.ServerDuplexStream<any, any>) {
  console.log('Client connected for chat.');

  // Terima stream dari klien
  call.on('data', (message: { user: string, content: string }) => {
    console.log(`[Server received from ${message.user}]: ${message.content}`);

    // Kirim kembali pesan ke klien
    call.write({
      user: 'Server',
      content: `Echo: ${message.content}`
    });
  });

  call.on('end', () => {
    console.log('Client disconnected.');
    call.end();
  });
}

function notifyHandler(call: grpc.ServerWritableStream<any, any>) {
  console.log('Sending notifications to client...');

  // Mengirim beberapa notifikasi secara berurutan
  call.write({
    user: 'Server',
    content: 'Hello, you have a new notification!'
  });

  call.write({
    user: 'Server',
    content: 'Reminder: You have a meeting in 10 minutes.'
  });

  // Setelah selesai, akhiri stream dengan `end()`
  call.end();
}

function main() {
  const server = new grpc.Server();
  server.addService(chat.ChatService.service, {
    Chat: chatHandler,
    Notify: notifyHandler
  });

  const port = '0.0.0.0:50051';
  server.bindAsync(port, grpc.ServerCredentials.createInsecure(), (err, boundPort) => {
    if (err) {
      console.error(err);
      return;
    }
    console.log(`Server running at ${port}`);
    server;
  });
}

main();