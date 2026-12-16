import { Pinecone } from "@pinecone-database/pinecone";

const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

async function createIndex() {
  const index = await pc.indexes.createForModel({
    name: "codetrace-v2",
    cloud: "aws",
    region: "us-east-1",
    embed: {
      model: "llama-text-embed-v2",
      fieldMap: {
        text: "chunk_text",
      },
    },
    waitUntilReady: true,
  });

  console.log("Index created successfully!");
  console.log(index);
}

createIndex().catch(console.error);
