import { useEffect, useMemo, useRef, useState } from "react";
import {
  Mic, MicOff, BookOpen, FileText, Brain, Languages,
  Volume2, Home, Settings, Sparkles, Copy, Trash2,
  Download, Menu, GraduationCap, UserRound, Save,
  CheckCircle, RotateCcw, Play, ShieldCheck
} from "lucide-react";
import "./App.css";

type TabName =
  | "Home"
  | "Voice Study"
  | "Smart Notes"
  | "Summary"
  | "Quiz"
  | "Languages"
  | "Settings"
  | "Profile";

type SavedNote = {
  id: number;
  title: string;
  content: string;
  createdAt: string;
};

type QuizQuestion = {
  question: string;
  options: string[];
  answer: string;
};

const menuItems = [
  { name: "Home" as TabName, icon: Home },
  { name: "Voice Study" as TabName, icon: Mic },
  { name: "Smart Notes" as TabName, icon: FileText },
  { name: "Summary" as TabName, icon: BookOpen },
  { name: "Quiz" as TabName, icon: Brain },
  { name: "Languages" as TabName, icon: Languages }
];

const languageOptions = [
  { value: "hi-IN", label: "Hindi" },
  { value: "en-IN", label: "English (India)" },
  { value: "mr-IN", label: "Marathi" },
  { value: "gu-IN", label: "Gujarati" },
  { value: "bn-IN", label: "Bengali" },
  { value: "ta-IN", label: "Tamil" },
  { value: "te-IN", label: "Telugu" },
  { value: "kn-IN", label: "Kannada" },
  { value: "ml-IN", label: "Malayalam" },
  { value: "pa-IN", label: "Punjabi" }
];

function App() {
  const [text, setText] = useState("");
  const [smartNotes, setSmartNotes] = useState<string[]>([]);
  const [savedNotes, setSavedNotes] = useState<SavedNote[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("voicefirst-notes") || "[]");
    } catch {
      return [];
    }
  });
  const [language, setLanguage] = useState("hi-IN");
  const [listening, setListening] = useState(false);
  const [activeTab, setActiveTab] = useState<TabName>("Home");
  const [summary, setSummary] = useState("");
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showScore, setShowScore] = useState(false);
  const [notice, setNotice] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [profileName, setProfileName] = useState(
    () => localStorage.getItem("voicefirst-profile-name") || "Student"
  );
  const [profileEmail, setProfileEmail] = useState(
    () => localStorage.getItem("voicefirst-profile-email") || ""
  );
  const recognitionRef = useRef<any>(null);
  const baseTextRef = useRef("");

  useEffect(() => {
    localStorage.setItem("voicefirst-notes", JSON.stringify(savedNotes));
  }, [savedNotes]);

  useEffect(() => {
    localStorage.setItem("voicefirst-profile-name", profileName);
    localStorage.setItem("voicefirst-profile-email", profileEmail);
  }, [profileName, profileEmail]);

  const selectedLanguage = useMemo(
    () => languageOptions.find((item) => item.value === language)?.label || "Hindi",
    [language]
  );

  const navigate = (tab: TabName) => {
    setActiveTab(tab);
    setMobileMenu(false);
    setNotice("");
  };

  const startListening = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setNotice("Speech recognition supported nahi hai. Google Chrome ya Microsoft Edge use karein.");
      return;
    }

    baseTextRef.current = text.trim();
    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;
    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setListening(true);
      setNotice("Listening... Ab bolna shuru karein.");
    };

    recognition.onresult = (event: any) => {
      let finalTranscript = "";
      let interimTranscript = "";
      for (let i = 0; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalTranscript += transcript + " ";
        else interimTranscript += transcript;
      }
      const completeText = [
        baseTextRef.current,
        finalTranscript.trim(),
        interimTranscript.trim()
      ].filter(Boolean).join(" ");
      setText(completeText);
    };

    recognition.onerror = (event: any) => {
      setListening(false);
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setNotice("Microphone permission blocked hai. Browser address bar mein microphone ko Allow karein.");
      } else if (event.error === "no-speech") {
        setNotice("Awaaz detect nahi hui. Mic ke paas clearly bolkar dobara try karein.");
      } else if (event.error === "audio-capture") {
        setNotice("Microphone nahi mil raha. Windows microphone settings check karein.");
      } else if (event.error === "network") {
        setNotice("Speech service ke liye internet connection check karein.");
      } else if (event.error !== "aborted") {
        setNotice(`Speech recognition error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };

    try {
      recognition.start();
    } catch (error) {
      console.error(error);
      setListening(false);
      setNotice("Recording start nahi ho paayi. Dobara try karein.");
    }
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
    setNotice("Recording stopped.");
  };

  const copyText = async () => {
    if (!text.trim()) {
      setNotice("Copy karne ke liye pehle text add karein.");
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setNotice("Text copied successfully!");
    } catch {
      setNotice("Copy nahi hua. Text manually select karke copy karein.");
    }
  };

  const downloadText = () => {
    if (!text.trim()) {
      setNotice("Download ke liye pehle text add karein.");
      return;
    }
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "voicefirst-notes.txt";
    link.click();
    URL.revokeObjectURL(url);
    setNotice("Notes downloaded.");
  };

  const clearText = () => {
    recognitionRef.current?.stop();
    setListening(false);
    setText("");
    setSummary("");
    setSmartNotes([]);
    setQuizQuestions([]);
    setAnswers({});
    setShowScore(false);
    setNotice("Study text cleared.");
  };

  const makeSummary = () => {
    if (!text.trim()) {
      setNotice("Summary banane ke liye pehle kuch text type ya speak karein.");
      return;
    }
    const sentences = text.split(/[।.!?\n]+/).map((s) => s.trim()).filter(Boolean);
    setSummary(
      sentences.slice(0, 3).join("। ") +
      (sentences.length > 3 ? "। बाकी सामग्री आपके मूल नोट्स में उपलब्ध है।" : "")
    );
    setNotice("Summary generated.");
    setActiveTab("Summary");
  };

  const generateSmartNotes = () => {
    if (!text.trim()) {
      setNotice("Smart Notes ke liye pehle kuch text type ya speak karein.");
      return;
    }
    const sentences = text.split(/[।.!?\n]+/).map((s) => s.trim()).filter((s) => s.length > 2);
    if (!sentences.length) {
      setNotice("Notes banane ke liye thoda aur content add karein.");
      return;
    }
    const notes = [
      `TOPIC: ${sentences[0].slice(0, 80)}`,
      "",
      "IMPORTANT POINTS:",
      ...(sentences.slice(1, 8).length
        ? sentences.slice(1, 8).map((point, index) => `${index + 1}. ${point}`)
        : [`1. ${sentences[0]}`]),
      "",
      "KEY CONCEPTS:",
      `• Total points: ${sentences.length}`,
      `• Language: ${selectedLanguage}`,
      "• Source: Voice transcription"
    ];
    setSmartNotes(notes);
    setNotice("Smart Notes generated.");
    setActiveTab("Smart Notes");
  };

  const saveSmartNotes = () => {
  if (!smartNotes.length) {
    setNotice("Pehle Generate Smart Notes par click karein.");
    return;
  }

  const title = smartNotes[0].replace("TOPIC: ", "").trim();
  const content = smartNotes.join("\n").trim();

  const normalize = (value: string) =>
    value.replace(/\s+/g, " ").trim().toLowerCase();

  const duplicate = savedNotes.some(
    (note) =>
      normalize(note.title) === normalize(title) &&
      normalize(note.content) === normalize(content)
  );

  if (duplicate) {
    setNotice("Ye notes pehle se save hain. Duplicate copy nahi banayi gayi.");
    return;
  }

  const newNote: SavedNote = {
    id: Date.now(),
    title,
    content,
    createdAt: new Date().toLocaleString()
  };

  setSavedNotes((previous) => [newNote, ...previous]);
  setNotice("Your notes have been saved!");
};

  const deleteSavedNote = (id: number) => {
    setSavedNotes((previous) => previous.filter((note) => note.id !== id));
    setNotice("Saved note deleted.");
  };

  const readAloud = () => {
    if (!text.trim()) {
      setNotice("Read Aloud ke liye pehle text add karein.");
      return;
    }
    if (!("speechSynthesis" in window)) {
      setNotice("Read Aloud is not supported in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    window.speechSynthesis.speak(utterance);
  };

  const generateQuiz = () => {
    const source = text.trim();
    if (!source) {
      setNotice("Quiz banane ke liye Voice Study mein text type ya speak karein.");
      return;
    }

    const stopWords = new Set([
      "और", "है", "हैं", "का", "की", "के", "में", "से", "को", "एक", "यह", "वह",
      "था", "थे", "पर", "लिए", "कर", "इस", "उस", "जो", "तक", "भी", "तो",
      "the", "and", "is", "are", "was", "were", "of", "in", "to", "a", "an",
      "for", "with", "that", "this", "from", "by", "on", "as", "it"
    ]);
    const getWords = (value: string) => value
      .replace(/[।,!?;:"“”(){}]/g, " ")
      .split(/\s+/)
      .map((word) => word.trim())
      .filter((word) => word.length > 1 && !stopWords.has(word.toLowerCase()));

    let sentences = source.split(/[।.!?\n]+/).map((s) => s.trim()).filter((s) => getWords(s).length >= 3);
    if (!sentences.length && getWords(source).length >= 4) sentences = [source];

    if (!sentences.length) {
      setNotice("MCQ ke liye kam se kam 4 meaningful words ya ek complete sentence add karein.");
      return;
    }

    const vocabulary = [...new Set(getWords(source))];
    const fallback = ["Learning", "Knowledge", "System", "Process", "Information", "शिक्षा", "ज्ञान", "प्रक्रिया"];
    const generated: QuizQuestion[] = [];

    for (const sentence of sentences) {
      if (generated.length >= 5) break;
      const words = getWords(sentence);
      if (words.length < 3) continue;

      const answer = words[words.length - 1];
      const distractors = [...new Set([
        ...vocabulary.filter((word) => word.toLowerCase() !== answer.toLowerCase()),
        ...fallback.filter((word) => word.toLowerCase() !== answer.toLowerCase())
      ])].slice(0, 3);

      if (distractors.length < 3) continue;
      const escaped = answer.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const questionText = sentence.replace(new RegExp(escaped, "i"), "_____");

      generated.push({
        question: `इस वाक्य के अनुसार खाली स्थान में सही शब्द चुनें: "${questionText}"`,
        options: [...distractors, answer].sort(() => Math.random() - 0.5),
        answer
      });
    }

    if (!generated.length) {
      setNotice("Is text se quiz nahi ban paaya. Thoda aur detailed study text add karein.");
      return;
    }

    setQuizQuestions(generated);
    setAnswers({});
    setShowScore(false);
    setNotice(`${generated.length} MCQ questions generated successfully.`);
    setActiveTab("Quiz");
  };

  const submitQuiz = () => {
    if (Object.keys(answers).length !== quizQuestions.length) {
      setNotice("Score dekhne se pehle sabhi questions ke answers select karein.");
      return;
    }
    setShowScore(true);
    setNotice("Quiz submitted. Your score is ready.");
  };

  const score = quizQuestions.filter((question, index) => answers[index] === question.answer).length;

  const renderVoiceStudy = () => (
    <section className="workspace-card">
      <div className="workspace-header">
        <div>
          <h2><Mic size={21} /> Voice Study Studio</h2>
          <p>Speak, transcribe and work with your study content.</p>
        </div>
        <div className="language-select">
          <Languages size={17} />
          <select value={language} onChange={(e) => setLanguage(e.target.value)}>
            {languageOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </div>
      </div>

      <div className="recording-area">
        <div className={`mic-circle ${listening ? "recording" : ""}`}><Mic size={32} /></div>
        <h3>{listening ? "Listening to you..." : "Ready to listen"}</h3>
        <p>{listening ? "Speak clearly. Your words will appear below." : "Click the microphone button and start speaking."}</p>
        <button className={`record-button ${listening ? "stop" : ""}`} onClick={listening ? stopListening : startListening}>
          {listening ? <MicOff size={19} /> : <Mic size={19} />}
          {listening ? "Stop Recording" : "Start Speaking"}
        </button>
        <span className="privacy-note">Microphone permission may be required · Chrome / Edge recommended</span>
      </div>

      <div className="transcription-section">
        <div className="transcription-heading">
          <h3><FileText size={18} /> Your Transcription</h3>
          <span>{text.length} characters</span>
        </div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Your spoken words will appear here. You can also type, paste or edit your study text." />
        <div className="text-actions">
          <button onClick={copyText} disabled={!text.trim()}><Copy size={16} /> Copy</button>
          <button onClick={downloadText} disabled={!text.trim()}><Download size={16} /> Download</button>
          <button onClick={clearText} disabled={!text.trim()}><Trash2 size={16} /> Clear</button>
          <button onClick={readAloud} disabled={!text.trim()}><Volume2 size={16} /> Read Aloud</button>
        </div>
      </div>

      <div className="ai-actions">
        <button className="ai-button" onClick={makeSummary}><Sparkles size={17} /> Generate Summary <span>Demo</span></button>
        <button className="ai-button secondary" onClick={generateSmartNotes}><FileText size={17} /> Generate Smart Notes</button>
        <button className="ai-button secondary" onClick={generateQuiz}><Brain size={17} /> Create Quiz</button>
      </div>
    </section>
  );

  const renderSmartNotes = () => (
    <>
      <section className="workspace-card">
        <div className="workspace-header">
          <div><h2><BookOpen size={21} /> Smart Study Notes</h2><p>Generate structured notes from your transcription.</p></div>
          <span>{savedNotes.length} saved notes</span>
        </div>
        {!smartNotes.length ? (
          <div className="empty-quiz">
            <p>Abhi Smart Notes generate nahi hue hain.</p>
            <p>Voice Study tab mein text add karein, phir Generate Smart Notes dabayein.</p>
            <button className="ai-button" onClick={() => navigate("Voice Study")}>Open Voice Study</button>
          </div>
        ) : (
          <>
            <div className="smart-notes-content">{smartNotes.map((line, index) => <p key={index}>{line || "\u00A0"}</p>)}</div>
            <button className="ai-button" onClick={saveSmartNotes}><Save size={17} /> Save My Notes</button>
          </>
        )}
      </section>
      <section className="workspace-card saved-notes-section">
        <div className="workspace-header"><div><h2><BookOpen size={21} /> My Saved Notes</h2><p>Your saved study material</p></div><span>{savedNotes.length} Notes</span></div>
        {savedNotes.length === 0 ? <p>No saved notes yet. Generate and save your first notes.</p> : (
          <div className="saved-notes-list">
            {savedNotes.map((note) => (
              <div className="saved-note-item" key={note.id}>
                <div><h3>{note.title}</h3><small>{note.createdAt}</small><pre>{note.content}</pre></div>
                <button onClick={() => deleteSavedNote(note.id)} title="Delete note"><Trash2 size={17} /></button>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );

  const renderQuiz = () => (
    <section className="workspace-card quiz-section">
      <div className="quiz-title">
        <div><h2><Brain size={21} /> Text to MCQ Quiz</h2><p>Practice questions generated from your study text.</p></div>
        <span>Demo · {quizQuestions.length} questions</span>
      </div>
      {!quizQuestions.length ? (
        <div className="empty-quiz">
          <p>Abhi quiz generate nahi hua hai.</p>
          <p>Voice Study mein study text add karein aur Create Quiz par click karein.</p>
          <button className="ai-button" onClick={() => navigate("Voice Study")}>Add Study Text</button>
          <button className="ai-button secondary" onClick={generateQuiz}><Brain size={16} /> Generate Quiz Now</button>
        </div>
      ) : (
        <>
          {quizQuestions.map((question, index) => (
            <div className="quiz-question" key={index}>
              <h3>Question {index + 1}</h3>
              <p>{question.question}</p>
              <div className="quiz-options">
                {question.options.map((option) => (
                  <label key={`${index}-${option}`} className={`quiz-option ${answers[index] === option ? "selected" : ""}`}>
                    <input type="radio" name={`question-${index}`} value={option} checked={answers[index] === option} disabled={showScore} onChange={() => setAnswers((previous) => ({ ...previous, [index]: option }))} />
                    {option}
                    {showScore && option === question.answer && <CheckCircle size={17} className="correct-icon" />}
                  </label>
                ))}
              </div>
              {showScore && <p className="answer-feedback">Correct answer: {question.answer}</p>}
            </div>
          ))}
          {showScore ? (
            <div className="quiz-score">
              <h3>Your score: {score} / {quizQuestions.length}</h3>
              <button className="ai-button" onClick={() => { setAnswers({}); setShowScore(false); setNotice("Try the quiz again."); }}><RotateCcw size={16} /> Try Again</button>
              <button className="ai-button secondary" onClick={generateQuiz}><Brain size={16} /> Generate New Quiz</button>
            </div>
          ) : <button className="ai-button submit-quiz" onClick={submitQuiz}>Submit Quiz</button>}
        </>
      )}
    </section>
  );

  const renderSummary = () => (
    <section className="workspace-card">
      <div className="workspace-header"><div><h2><BookOpen size={21} /> Quick Summary</h2><p>Short summary of your current study text.</p></div></div>
      {!summary ? (
        <div className="empty-quiz">
          <p>Abhi summary generate nahi hui hai.</p>
          <button className="ai-button" onClick={makeSummary}><Sparkles size={16} /> Generate Summary</button>
          <button className="ai-button secondary" onClick={() => navigate("Voice Study")}>Open Voice Study</button>
        </div>
      ) : <div className="summary-result"><h3><Sparkles size={18} /> Your Summary <span>Demo Mode</span></h3><p>{summary}</p></div>}
    </section>
  );

  const renderLanguages = () => (
    <section className="workspace-card">
      <div className="workspace-header"><div><h2><Languages size={21} /> Language Preferences</h2><p>Choose the language for voice recognition and read aloud.</p></div></div>
      <div className="language-select language-settings">
        <label htmlFor="app-language">App language</label>
        <select id="app-language" value={language} onChange={(e) => setLanguage(e.target.value)}>
          {languageOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
      </div>
      <p className="privacy-note">Note: Speech recognition language availability depends on your browser's speech service. Mixed Hindi-English recognition may not be fully accurate.</p>
      <button className="ai-button" onClick={() => navigate("Voice Study")}><Mic size={16} /> Start Voice Study</button>
    </section>
  );

  const renderSettings = () => (
    <section className="workspace-card">
      <div className="workspace-header"><div><h2><Settings size={21} /> Settings</h2><p>Manage your VoiceFirst app preferences.</p></div></div>
      <div className="settings-row"><div><strong>Speech language</strong><p>Language used for microphone recognition and read aloud.</p></div>
        <select value={language} onChange={(e) => setLanguage(e.target.value)}>{languageOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select>
      </div>
      <div className="settings-row"><div><strong>Saved notes</strong><p>{savedNotes.length} notes stored in this browser.</p></div><button className="text-action-button" onClick={() => navigate("Smart Notes")}>View Notes</button></div>
      <div className="settings-row"><div><strong>Clear study workspace</strong><p>Remove current transcription, summary, and unsaved generated content.</p></div><button className="text-action-button" onClick={clearText}>Clear Workspace</button></div>
      <p className="privacy-note"><ShieldCheck size={15} /> Your saved notes and profile details are stored locally in this browser.</p>
    </section>
  );

  const renderProfile = () => (
    <section className="workspace-card">
      <div className="workspace-header"><div><h2><UserRound size={21} /> My Profile</h2><p>Update your learner profile.</p></div></div>
      <div className="profile-avatar"><GraduationCap size={34} /></div>
      <div className="profile-form">
        <label htmlFor="profile-name">Your name</label>
        <input id="profile-name" value={profileName} onChange={(e) => setProfileName(e.target.value)} placeholder="Enter your name" />
        <label htmlFor="profile-email">Email (optional)</label>
        <input id="profile-email" type="email" value={profileEmail} onChange={(e) => setProfileEmail(e.target.value)} placeholder="Enter your email" />
        <button className="ai-button" onClick={() => { localStorage.setItem("voicefirst-profile-name", profileName); localStorage.setItem("voicefirst-profile-email", profileEmail); setNotice("Profile saved successfully."); }}><Save size={16} /> Save Profile</button>
      </div>
    </section>
  );

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><GraduationCap size={25} /></div>
          <div><h2>VoiceFirst</h2><span>INDIA</span></div>
        </div>
        <p className="menu-label">MENU</p>
        <nav>
          {menuItems.map((item) => {
            const Icon = item.icon;
            return <button type="button" key={item.name} className={`nav-item ${activeTab === item.name ? "active" : ""}`} onClick={() => navigate(item.name)}>
              <Icon size={19} /><span>{item.name}</span>
            </button>;
          })}
        </nav>
        <div className="sidebar-bottom">
          <button type="button" className={`nav-item ${activeTab === "Settings" ? "active" : ""}`} onClick={() => navigate("Settings")}><Settings size={19} /> Settings</button>
          <button type="button" className={`nav-item profile-nav ${activeTab === "Profile" ? "active" : ""}`} onClick={() => navigate("Profile")}>
            <div className="avatar">VF</div><span>{profileName || "Student"}</span><UserRound size={16} />
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button type="button" className="menu-button" onClick={() => setMobileMenu((open) => !open)}><Menu /></button>
          <div className="breadcrumb">Workspace / <strong>{activeTab}</strong></div>
          <div className="top-actions">
            <span className="language-badge">🇮🇳 {selectedLanguage}</span>
            <button type="button" className="avatar small profile-button" title="Open profile" onClick={() => navigate("Profile")}><UserRound size={17} /></button>
          </div>
        </header>

        <div className="content-area">
          {notice && <div className="error-message" role="status"><span>{notice}</span><button type="button" onClick={() => setNotice("")}>Dismiss</button></div>}

          {activeTab === "Home" && <>
            <section className="welcome-section"><div>
              <span className="eyebrow"><Sparkles size={14} /> YOUR AI LEARNING COMPANION</span>
              <h1>Learn in your <span>own language.</span></h1>
              <p>Speak naturally. Capture ideas. Learn without language barriers.</p>
            </div></section>
            <div className="feature-grid">
              <button className="feature-card purple" onClick={() => navigate("Voice Study")}><div className="feature-icon"><Mic size={21} /></div><h3>Voice to Text</h3><p>Speak in your language and turn your voice into editable text.</p></button>
              <button className="feature-card blue" onClick={() => navigate("Smart Notes")}><div className="feature-icon"><FileText size={21} /></div><h3>Smart Notes</h3><p>Capture and organize your learning notes.</p></button>
              <button className="feature-card peach" onClick={() => navigate("Quiz")}><div className="feature-icon"><Brain size={21} /></div><h3>Quick Quiz</h3><p>Generate practice MCQs from your study text.</p></button>
            </div>
            <div className="workspace-card">
              <div className="workspace-header"><div><h2>Welcome, {profileName || "Student"}!</h2><p>Continue your learning from here.</p></div></div>
              <div className="ai-actions">
                <button className="ai-button" onClick={() => navigate("Voice Study")}><Mic size={17} /> Start Speaking</button>
                <button className="ai-button secondary" onClick={() => navigate("Smart Notes")}><BookOpen size={17} /> My Notes ({savedNotes.length})</button>
                <button className="ai-button secondary" onClick={() => navigate("Quiz")}><Brain size={17} /> Create Quiz</button>
              </div>
            </div>
          </>}

          {activeTab === "Voice Study" && renderVoiceStudy()}
          {activeTab === "Smart Notes" && renderSmartNotes()}
          {activeTab === "Summary" && renderSummary()}
          {activeTab === "Quiz" && renderQuiz()}
          {activeTab === "Languages" && renderLanguages()}
          {activeTab === "Settings" && renderSettings()}
          {activeTab === "Profile" && renderProfile()}

          <div className="demo-disclaimer"><Sparkles size={16} /><span>Voice transcription browser speech service par depend karti hai. Summary, Smart Notes aur MCQ generation abhi demo logic hai; real AI API connected nahi hai.</span></div>
          <footer>VoiceFirst India · Speak your language. Learn without limits.</footer>
        </div>
      </main>
    </div>
  );
}

export default App;
