<div align="center">

# 🎙️ Multilingual Speech Emotion Detection
### *Using Unified Cross-Linguistic Emotion Cues*

**Punjabi · Hindi · Bangla**

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat-square&logo=python&logoColor=white)
![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=flat-square&logo=pytorch&logoColor=white)
![TensorFlow](https://img.shields.io/badge/TensorFlow-FF6F00?style=flat-square&logo=tensorflow&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js_15-000000?style=flat-square&logo=nextdotjs&logoColor=white)

> A multilingual Speech Emotion Recognition (SER) framework combining language-specific deep learning models with a full-stack demo application — supporting Punjabi, Hindi, and Bangla.

</div>

---

## 📋 Table of Contents

- [Abstract](#-abstract)
- [Results at a Glance](#-results-at-a-glance)
- [Deep Learning Approach](#-deep-learning-approach)
- [Datasets](#-datasets)
- [System Overview](#-system-overview)
- [Tech Stack](#-tech-stack)
- [Repository Structure](#-repository-structure)
- [How to Run](#-how-to-run)
- [API Endpoints](#-api-endpoints)
- [Frontend Pages](#-frontend-pages)
- [Limitations](#-limitations)
- [Future Scope](#-future-scope)

---

## 🧠 Abstract

Speech Emotion Recognition (SER) enables machines to infer human emotions from speech signals. This project presents a **multilingual SER framework** for Punjabi, Hindi, and Bangla using language-specific deep learning models:

| Language | Architecture | Best Accuracy | Macro F1 |
|----------|-------------|---------------|----------|
| **Punjabi** | Fine-tuned `Wav2Vec2` | **96.88%** | **0.9685** |
| **Hindi** | `CNN + BiLSTM + Attention` | ~48–50% | — |
| **Bangla** | `CNN + BiLSTM` | Experimental | ~0.249 |

The Punjabi model delivers **near production-grade** performance. Hindi is evaluated under a strict speaker-independent setup, which reflects real-world generalization difficulty. Bangla remains a low-resource research track with room for future improvement.

---

## 🏆 Results at a Glance

```
Punjabi   ████████████████████  96.88%  ← Transformer (Wav2Vec2)
Hindi     █████░░░░░░░░░░░░░░░  ~49%    ← CNN + BiLSTM + Attention
Bangla    ██░░░░░░░░░░░░░░░░░░  Exp.    ← CNN + BiLSTM
```

**Key insight:** Transformer-based transfer learning (`Wav2Vec2`) significantly outperforms CNN-only pipelines. Dataset size and speaker independence are the strongest predictors of final performance.

---

## 🔬 Deep Learning Approach

### 🟣 Punjabi — Transformer-Based `Wav2Vec2`

Fine-tuned `facebook/wav2vec2-base` on the Punjabi Speech Emotion Dataset. Since Wav2Vec2 is pretrained on large-scale unlabeled audio, it learns strong speech representations **directly from raw waveforms** — no handcrafted feature engineering required. This produced the best results in the entire project.

- **Input:** Raw waveform at 16 kHz
- **Classes:** Anger, Happy, Neutral, Sad
- **Strategy:** Balanced subset sampling to counter class imbalance

### 🟢 Hindi — `CNN + BiLSTM + Attention`

A hybrid neural architecture operating on Log-Mel spectrogram features:

- `CNN` — local spectral pattern extraction
- `BiLSTM` — temporal context modeling in both directions
- `Attention` — focus on emotionally informative time regions

Evaluated under a **speaker-independent split** (unseen speakers at test time), which is a harder and more realistic setting than random splits.

### 🔴 Bangla — `CNN + BiLSTM`

A lighter architecture without attention, chosen to fit the small BANSpEmo dataset (~792 samples). Attention adds parameters that overfit quickly with so little data. The model shows class collapse tendencies, especially toward high-energy emotion classes.

---

## 📊 Datasets

### Punjabi Speech Emotion Dataset
- **Source:** [Kaggle](https://www.kaggle.com/datasets/fatimatuzahra9115/punjabi-emotional-speech-dataset-rasa)
- **Samples:** 9,634
- **Classes:** Anger, Happy, Neutral, Sad
- **Challenge:** Strong neutral class dominance → solved via balanced subset sampling

### Hindi Speech Emotion Dataset
- **Source:** [Kaggle](https://www.kaggle.com/datasets/vishlb/speech-emotion-recognition-hindi)
- **Samples:** ~3,200 (after augmentation)
- **Classes:** Anger, Happy, Neutral, Sad
- **Challenge:** High speaker variability; speaker-independent split used

### BANSpEmo — Bangla
- **Source:** [Mendeley Data](https://data.mendeley.com/datasets/rdwn4bs5ky/2)
- **Samples:** 792
- **Speakers:** 22
- **Classes:** Disgust, Happy, Sad, Surprised, Anger, Fear
- **Challenge:** Severely limited data; stable deep learning training is difficult

---

## ⚙️ System Overview

```
User uploads audio
        │
        ▼
 Whisper transcription
        │
        ▼
 Language detection
 (Gemini API or heuristic fallback)
        │
   ┌────┴────────────┐
   ▼                 ▼                 ▼
Punjabi           Hindi             Bangla
Wav2Vec2     CNN+BiLSTM+Attn     CNN+BiLSTM
   │                 │                 │
   └────────┬────────┘─────────────────┘
            ▼
   Emotion label + class scores
            │
            ▼
   Sentiment mapping
            │
            ▼
   Optional TTS response
```

### Backend Services

| File | Responsibility |
|------|---------------|
| `agent_controller.py` | Transcribes audio, routes to the right language model |
| `predictor.py` | Loads all three models, runs per-language inference |
| `pipeline.py` | Combines routing + prediction + sentiment + TTS |
| `transcription.py` | Whisper-based audio transcription |
| `tts.py` | gTTS-based text-to-speech response generation |

---

## 🛠️ Tech Stack

### Backend
`FastAPI` · `Pydantic` · `PyTorch` · `TensorFlow` · `Transformers` · `Librosa` · `Whisper` · `gTTS`

### Frontend
`Next.js 15` · `React 19` · `Tailwind CSS` · `Framer Motion` · `Zustand` · `Recharts`

### Experimentation
`Jupyter Notebook` · `NumPy` · `Pandas` · `Matplotlib` · `Seaborn` · `scikit-learn`

---

## 📁 Repository Structure

```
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
│   ├── punjabi/              ← Wav2Vec2 model assets
│   │   ├── config.json
│   │   └── model.safetensors
│   ├── bengali/              ← Bengali model assets
│   │   ├── config.json
│   │   └── model.safetensors
│   ├── hindi/                ← Keras model assets
│   │   ├── hindi_ser_cnn_bilstm.h5
│   │   └── hindi_ser_attention.keras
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

**Model paths (configured in `backend/app/core/config.py`):**
- Punjabi → `backend/punjabi/`
- Bengali → `backend/bengali/`
- Hindi → `backend/hindi/hindi_ser_cnn_bilstm.h5`

---

## 🚀 How to Run

### 1. Clone the repository

```bash
cd /path/to/DL_FINAL_REVIEW
```

### 2. Backend setup

```bash
# Create and activate virtual environment
python3 -m venv .venv
source .venv/bin/activate

# Install dependencies
pip install -r backend/requirements.txt
```

**Optional:** For Gemini-based language routing, add your key to `backend/.env`:

```env
GEMINI_API_KEY=your_key_here
```

Start the backend:

```bash
uvicorn app.main:app --reload --app-dir backend
```

Backend runs at: `http://localhost:8000`

### 3. Frontend setup

```bash
cd frontend
npm install
```

Set environment variable in `frontend/.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at: `http://localhost:3000`

### 4. Verify

```bash
curl http://localhost:8000/health
# Expected: {"status":"ok"}
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health check |
| `POST` | `/agent/analyze` | Auto-detect language and predict emotion |
| `POST` | `/predict/punjabi` | Punjabi-specific prediction |
| `POST` | `/predict/bengali` | Bengali-specific prediction |
| `POST` | `/predict/hindi` | Hindi-specific prediction |
| `POST` | `/full-pipeline` | Full pipeline: transcribe → route → predict → TTS |
| `POST` | `/tts` | Text-to-speech generation |

### Example: Direct prediction

```bash
curl -X POST http://localhost:8000/predict/punjabi \
  -F "audio=@/path/to/audio.wav"
```

### Example: Full pipeline

```bash
curl -X POST http://localhost:8000/full-pipeline \
  -F "audio=@/path/to/audio.wav" \
  -F "explain=true" \
  -F "include_tts=false"
```

---

## 🖥️ Frontend Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page |
| `/punjabi` | Punjabi model interface |
| `/bengali` | Bengali model interface |
| `/hindi` | Hindi model interface |
| `/results` | Result visualizations |
| `/insights` | Insights dashboard |
| `/workspace` | Upload and process audio |

---

## ⚠️ Limitations

- **Punjabi** is the most mature model and the strongest performer.
- **Hindi** struggles under speaker-independent evaluation — ~49% reflects real generalization difficulty, not a bug.
- **Bangla** is still experimental; severe data scarcity causes class collapse tendencies.
- End-to-end quality may vary depending on local `torch`, `tensorflow`, `librosa`, and transcription runtime versions.

---

## 🔭 Future Scope

- [ ] Add more Indian languages: Tamil, Telugu, Marathi
- [ ] Cross-lingual transfer learning between related languages
- [ ] Replace heuristic routing with a dedicated multilingual language classifier
- [ ] Stronger augmentation and multilingual pretraining for Bangla
- [ ] Real-time streaming SER for production-grade deployment
- [ ] Explore unified multilingual models (e.g., mSER, cross-attention fusion)

---

## 📓 Notebooks

The `notebook/` directory contains all experimentation work:

| Notebook | Contents |
|----------|----------|
| `Punjabi_SER_Mac_FINAL.ipynb` | Wav2Vec2 fine-tuning, evaluation, model export |
| `Bengali_SER_BANSpEmo_Improved.ipynb` | Improved Bengali training run |
| `Bengali_SER_BANSpEmo_Mac.ipynb` | Bengali baseline experiments |

---

## 🏁 Conclusion

This project demonstrates a **practical multilingual SER framework** across Punjabi, Hindi, and Bangla — combining research experimentation with a runnable full-stack application.

- **Punjabi** shows that transformer-based transfer learning can deliver near production-grade emotion recognition even in a regional language setting.
- **Hindi** highlights the difficulty of speaker-independent SER — a realistic and important evaluation criterion.
- **Bangla** provides a valuable low-resource research track and a foundation for future multilingual expansion.

---

<div align="center">

Made with care · Punjabi · Hindi · Bangla · More languages coming soon

</div>