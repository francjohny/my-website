---
title: Private RAG on WebGPU
headline: The Model Comes to Your Data
summary: >-
  Legal, health and client documents often can't leave the device, which rules out hosted AI.
  Running retrieval and a small language model entirely in the browser on WebGPU, and measuring
  what that costs in quality and speed.
domains: [AI & ML]
stack: [WebGPU, Transformers.js, IndexedDB, Web Workers]
measuredBy: Retrieval recall@10 and answer faithfulness against a server-side baseline, plus latency and memory on mid-range laptops.
lookingFor: A WebGPU or model-quantization engineer, and a legal or health team that can't use hosted models.
session:
  decide: >-
    Whether your documents can be searched and answered on the device, which models fit, and what you
    trade in quality and speed.
  review: >-
    Send your retrieval-augmented generation design. The memo ranks privacy, retrieval-quality and
    cost risks, with fixes.
---

## The problem

Many teams can't send sensitive documents to a hosted model at all: legal, health and client material often must not leave the device. Retrieval-augmented generation usually assumes a server.

## The approach

Run the whole pipeline in the browser: chunking, embeddings and a vector index stored in IndexedDB, plus a small quantized language model running on WebGPU in a Web Worker. Nothing is uploaded, and the app works offline once loaded.

## How it will be measured

Retrieval recall@10 and answer faithfulness compared with a server-side pipeline on the same documents, plus time to first token and memory use on mid-range laptops.

## Milestones

- [ ] In-browser embeddings and vector search over local files.
- [ ] Answer generation with a small model on WebGPU.
- [ ] Benchmarks against a server-side baseline.
