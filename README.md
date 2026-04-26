# Multilingual Speech Emotion Detection Using Unified Cross-Linguistic Emotion Cues

A multilingual Speech Emotion Recognition (SER) project for Punjabi, Hindi, and Bangla that combines language-specific deep learning models with a full-stack demo application. The repository includes trained backend model assets, FastAPI inference APIs, a Next.js frontend, and experiment notebooks used during development.

## Abstract

Speech Emotion Recognition (SER) is an important area of affective computing that enables machines to infer human emotions from speech signals. This project presents a multilingual SER framework for Punjabi, Hindi, and Bangla using language-specific deep learning models:

- Punjabi: fine-tuned `Wav2Vec2` transformer
- Hindi: `CNN + BiLSTM + Attention`
- Bangla: `CNN + BiLSTM`

The Punjabi model delivers the strongest performance, reaching `96.88%` test accuracy with `0.9685` macro F1 on a balanced evaluation set. Hindi is evaluated under a speaker-independent setup and reaches roughly `48-50%` accuracy, highlighting the difficulty of generalizing across unseen speakers. Bangla remains an experimental track because of the much smaller dataset size, but the project establishes a scalable multilingual framework that can be extended to additional languages.

## Problem Statement

Most SER systems are built for high-resource languages, while regional languages such as Punjabi, Hindi, and Bangla remain less explored because of limited datasets, imbalance, and weaker baseline tooling. In multilingual SER, the challenge grows further because:

- emotions are expressed differently across languages and speaker communities
- acoustic patterns vary across datasets
- low-resource settings increase overfitting risk
- single-model approaches often fail to generalize reliably

This project addresses that gap by building separate language-aware pipelines under one unified system.

## Objectives

- Build a multilingual SER system for Punjabi, Hindi, and Bangla speech.
- Train language-specific deep learning models suited to each dataset.
- Compare performance across languages and architectures.
- Use transfer learning where it is most beneficial, especially with `Wav2Vec2`.
- Provide a practical codebase that can scale to more languages later.

## Project Highlights

- Full-stack demo with `FastAPI` backend and `Next.js` frontend
- Agent-style routing pipeline that selects the likely language before emotion prediction
- Punjabi, Bangla/Bengali, and Hindi prediction endpoints available independently
- Local model assets already placed under `backend/`
- Optional TTS response generation
- Notebooks included for model experimentation and training work

## Deep Learning Approach

### Punjabi: Transformer-Based `Wav2Vec2`

Punjabi uses a fine-tuned `facebook/wav2vec2-base` model. Because `Wav2Vec2` is pretrained on large-scale unlabeled audio, it learns strong speech representations directly from waveforms and avoids heavy handcrafted feature engineering. This produced the best results in the project.

### Hindi: `CNN + BiLSTM + Attention`

Hindi uses Log-Mel based features and a hybrid neural architecture:

- `CNN` for local spectral pattern extraction
- `BiLSTM` for temporal context in both directions
- `Attention` to focus on emotionally informative time regions

This setup performed best among the Hindi experiments, especially under a speaker-independent split.

### Bangla: `CNN + BiLSTM`

Bangla uses a lighter `CNN + BiLSTM` architecture without attention. This choice fits the much smaller BANSpEmo dataset better and helps control overfitting, though the task remains data-limited.

## Datasets

### Punjabi Speech Emotion Dataset

- Source: Kaggle
- Link: `https://www.kaggle.com/datasets/fatimatuzahra9115/punjabi-emotional-speech-dataset-rasa`
- Total samples: `9,634`
- Classes used: `Anger`, `Happy`, `Neutral`, `Sad`
- Key issue: strong class imbalance, especially neutral dominance
- Strategy: balanced subset sampling for fairer evaluation

### Hindi Speech Emotion Dataset

- Source: Kaggle
- Link: `https://www.kaggle.com/datasets/vishlb/speech-emotion-recognition-hindi`
- Effective samples: about `3,200` after augmentation
- Classes used: `Anger`, `Happy`, `Neutral`, `Sad`
- Split: speaker-independent, with unseen speakers reserved for test
- Key issue: strong speaker variability

### Bangla Speech Emotion Dataset (BANSpEmo)

- Source: Mendeley Data
- Link: `https://data.mendeley.com/datasets/rdwn4bs5ky/2`
- Total samples: `792`
- Speakers: `22`
- Classes: `Disgust`, `Happy`, `Sad`, `Surprised`, `Anger`, `Fear`
- Key issue: limited data, making stable deep learning training difficult

## Preprocessing and Features

The report and notebooks describe a shared preprocessing philosophy across languages:

- resampling audio to `16 kHz`
- trimming or normalizing duration where needed
- silence handling / voice-activity-aware cleanup
- noise reduction
- amplitude normalization
- class balancing for Punjabi

Feature/model strategy by language:

- Punjabi: raw waveform into `Wav2Vec2`
- Hindi: Log-Mel spectrogram features with temporal modeling
- Bangla: spectrogram-based features with a compact sequence model

## Results Summary

### Punjabi

- Test Accuracy: `96.88%`
- Macro F1: `0.9685`
- Best overall model in the project

### Hindi

- Best observed test accuracy: about `48-50%`
- Best architecture: `CNN + BiLSTM + Attention`
- Main challenge: speaker-independent generalization

### Bangla

- Experimental/research stage
- Stage-2 validation macro F1 reported around `0.249`
- Test-time behavior shows class collapse tendencies, especially toward high-energy classes

## Cross-Language Insights

- Transformer-based transfer learning clearly outperformed CNN-only pipelines.
- Dataset size strongly influenced final performance.
- Speaker independence creates a much harder and more realistic evaluation setting.
- Language-specific models are more effective here than forcing one shared model across all languages.
- Bangla likely needs more augmentation, pretraining, or cross-lingual transfer to become production-ready.

## System Overview

This repository is more than notebooks. It includes a working application pipeline:

1. User uploads speech from the frontend.
2. Backend transcribes the audio and estimates the language.
3. The request is routed to the matching model endpoint.
4. The selected model predicts the emotion label and class scores.
5. The app maps emotion to coarse sentiment and can optionally synthesize a TTS response.

## Tech Stack

### Backend

- `FastAPI`
- `Pydantic`
- `Transformers`
- `PyTorch`
- `TensorFlow`
- `Librosa`
- `Whisper`
- `gTTS`

### Frontend

- `Next.js 15`
- `React 19`
- `Tailwind CSS`
- `Framer Motion`
- `Zustand`
- `Recharts`

### Experimentation

- `Jupyter Notebook`
- `NumPy`
- `Pandas`
- `Matplotlib`
- `Seaborn`
- `scikit-learn`

## Repository Structure

```text
DL_FINAL_REVIEW/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes.py
│   │   ├── core/
│   │   │   └── config.py
│   │   ├── models/
│   │   │   └── schemas.py
│   │   ├── services/
│   │   │   ├── agent_controller.py
│   │   │   ├── audio.py
│   │   │   ├── pipeline.py
│   │   │   ├── predictor.py
│   │   │   ├── transcription.py
│   │   │   └── tts.py
│   │   └── main.py
│   ├── punjabi/
│   │   ├── config.json
│   │   ├── model.safetensors
│   │   └── checkpoint-*/
│   ├── bengali/
│   │   ├── config.json
│   │   ├── model.safetensors
│   │   └── checkpoint-*/
│   ├── hindi/
│   │   ├── hindi_ser_cnn_bilstm.h5
│   │   ├── hindi_ser_attention.keras
│   │   └── train_cnn_bilstm.py
│   ├── static/
│   └── requirements.txt
├── frontend/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── punjabi/page.tsx
│   │   ├── bengali/page.tsx
│   │   ├── hindi/page.tsx
│   │   ├── results/page.tsx
│   │   ├── insights/page.tsx
│   │   └── workspace/page.tsx
│   ├── components/
│   ├── lib/
│   ├── package.json
│   └── .env.example
├── notebook/
│   ├── Punjabi_SER_Mac_FINAL.ipynb
│   ├── Bengali_SER_BANSpEmo_Improved.ipynb
│   └── Bengali_SER_BANSpEmo_Mac.ipynb
└── README.md
```

## Important Model Paths

The backend is now configured to load models directly from the repository:

- Punjabi model: `backend/punjabi`
- Bengali model: `backend/bengali`
- Hindi model: `backend/hindi/hindi_ser_cnn_bilstm.h5`

These defaults are defined in [backend/app/core/config.py](/Users/shreyashgautam/DL_FINAL_REVIEW/backend/app/core/config.py:1).

## How to Run

### 1. Clone or open the project

Open the repository root:

```bash
cd /Users/shreyashgautam/DL_FINAL_REVIEW
```

### 2. Backend setup

Create a virtual environment and install backend dependencies:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
```

Optional: if you want Gemini-based language routing, set a key in `backend/.env`:

```env
GEMINI_API_KEY=your_key_here
```

Then start the backend:

```bash
uvicorn app.main:app --reload --app-dir backend
```

Backend will run on:

```text
http://localhost:8000
```

### 3. Frontend setup

Move into the frontend and install dependencies:

```bash
cd frontend
npm install
```

Create or verify the frontend environment file:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

Start the frontend:

```bash
npm run dev
```

Frontend will run on:

```text
http://localhost:3000
```

### 4. Health check

Once the backend is up, verify:

```bash
curl http://localhost:8000/health
```

Expected response:

```json
{"status":"ok"}
```

## API Endpoints

### Core endpoints

- `GET /health`
- `POST /agent/analyze`
- `POST /predict/punjabi`
- `POST /predict/bengali`
- `POST /predict/hindi`
- `POST /full-pipeline`
- `POST /tts`

### Example prediction request

```bash
curl -X POST http://localhost:8000/predict/punjabi \
  -F "audio=@/absolute/path/to/audio.wav"
```

### Example full pipeline request

```bash
curl -X POST http://localhost:8000/full-pipeline \
  -F "audio=@/absolute/path/to/audio.wav" \
  -F "explain=true" \
  -F "include_tts=false"
```

## What the Backend Does

### `agent_controller.py`

- transcribes uploaded audio
- tries Gemini routing if API key is available
- otherwise falls back to heuristic language routing
- returns language, confidence, route, transcript, and reasoning steps

### `predictor.py`

- loads Punjabi and Bengali Hugging Face style checkpoints
- loads Hindi Keras model
- runs per-language inference
- falls back to deterministic stable scores if runtime inference dependencies fail

### `pipeline.py`

- combines language routing and prediction
- maps predicted emotion to sentiment
- optionally generates TTS output

## Frontend Pages

- `/` landing page
- `/punjabi` Punjabi-focused model page
- `/bengali` Bengali-focused model page
- `/hindi` Hindi-focused model page
- `/results` result visualizations
- `/insights` insights dashboard
- `/workspace` working interface for uploads and processing

## Notebooks and Research Assets

The `notebook/` directory contains the experimentation work that supports the report:

- `Punjabi_SER_Mac_FINAL.ipynb`
- `Bengali_SER_BANSpEmo_Improved.ipynb`
- `Bengali_SER_BANSpEmo_Mac.ipynb`

These notebooks document training, preprocessing, evaluation plots, and model export steps for the language-specific experiments.

## Limitations

- Punjabi is the most mature and strongest-performing model.
- Hindi remains challenging because of speaker-independent evaluation.
- Bangla is still experimental because of severe data scarcity.
- End-to-end quality can vary depending on local audio/runtime dependencies such as `torch`, `tensorflow`, `librosa`, and transcription support.

## Future Scope

- Add more Indian languages such as Tamil, Telugu, and Marathi.
- Improve Bangla with stronger augmentation and multilingual pretraining.
- Explore cross-lingual transfer learning between related languages.
- Replace heuristic routing with a stronger multilingual classifier.
- Expand the app into a more production-ready real-time SER platform.

## Conclusion

This project demonstrates a practical multilingual SER framework across Punjabi, Hindi, and Bangla, combining research experimentation with a runnable application stack. Punjabi shows that transformer-based transfer learning can deliver near production-grade emotion recognition in a regional language setting. Hindi highlights the difficulty of speaker-independent SER, while Bangla provides a valuable low-resource research track for future improvement.

## Quick Start

If you just want the app running quickly:

```bash
cd /Users/shreyashgautam/DL_FINAL_REVIEW
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
uvicorn app.main:app --reload --app-dir backend
```

In a second terminal:

```bash
cd /Users/shreyashgautam/DL_FINAL_REVIEW/frontend
npm install
npm run dev
```
