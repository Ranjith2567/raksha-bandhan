import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [started, setStarted] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [giftOpenState, setGiftOpenState] = useState(false);
  
  // Floating Interactive Clicks
  const [floatingNotes, setFloatingNotes] = useState([]);

  // "Open When..." Letters State
  const [activeEnvelope, setActiveEnvelope] = useState(null);

  // Quiz State
  const [quizStep, setQuizStep] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizFeedback, setQuizFeedback] = useState("");

  // Scratch Card State
  const [isScratched, setIsScratched] = useState(false);

  // Live Counter State (2006 to current live days)
  const [timeTogether, setTimeTogether] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // Time Capsule State (With localStorage sync)
  const [capsuleInput, setCapsuleInput] = useState(() => {
    return localStorage.getItem("sibling_capsule_promise") || "";
  });
  const [capsuleSaved, setCapsuleSaved] = useState(() => {
    return localStorage.getItem("sibling_capsule_saved") === "true";
  });

  // List of cool & emotional default captions (No repeats logic)
  const defaultCaptions = [
    "Our special memory together ✨",
    "Moments that feel like home 🏡❤️",
    "Captured a piece of our heart 📸",
    "Unbreakable bond, unforgettable smiles 🥰",
    "Little moments, sweetest memories 💫",
    "Forever my favorite partner-in-crime 🤝",
    "Thirumbi paartha oru azhagaana nimidam 🌟",
    "This smile right here means everything 😊"
  ];

  // Memory Scrapbook Photo Upload State (With localStorage sync & proper fallback)
  const [memoryPhotos, setMemoryPhotos] = useState(() => {
    const savedPhotos = localStorage.getItem("sibling_memories_v2");
    if (savedPhotos) {
      try {
        const parsed = JSON.parse(savedPhotos);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        // fallback
      }
    }
    return [
      { src: "/assets/memory1.png", caption: "My keeper of secrets 🤫✨" },
      { src: "/assets/memory2.png", caption: "Battles for chocolates, love for a lifetime 🍫❤️" },
      { src: "/assets/memory3.png", caption: "Rainy days & paper boat dreams 🌧️⛵" }
    ];
  });
  
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  // CLOUDINARY IMAGE UPLOAD FUNCTION WITH RANDOM CAPTIONS
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setIsUploading(true);
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", "ml_default");

      try {
        const response = await fetch("https://api.cloudinary.com/v1_1/q9ms4pcb/image/upload", {
          method: "POST",
          body: formData,
        });
        const data = await response.json();
        
        if (data.secure_url) {
          // Pick a random caption from the list
          const randomCaption = defaultCaptions[Math.floor(Math.random() * defaultCaptions.length)];

          const newPhoto = {
            src: data.secure_url,
            caption: randomCaption
          };
          
          setMemoryPhotos((prev) => {
            const updatedPhotos = [...prev, newPhoto];
            localStorage.setItem("sibling_memories_v2", JSON.stringify(updatedPhotos));
            setCurrentPhotoIndex(updatedPhotos.length - 1);
            return updatedPhotos;
          });
          
          alert("Photo uploaded successfully with a cute caption! 🎉");
        } else {
          console.error("Cloudinary Error:", data);
          alert("Upload failed: " + (data.error?.message || "Unknown error"));
        }
      } catch (error) {
        console.error("Image upload failed", error);
        alert("Image upload failed. Please check your network!");
      } finally {
        setIsUploading(false);
      }
    }
  };

  // DELETE PHOTO FUNCTION (Only for uploaded/real photos i.e., index >= 3)
  const handleDeletePhoto = (indexToDelete) => {
    if (indexToDelete < 3) {
      alert("Default special memories cannot be deleted! 💛");
      return;
    }

    if (window.confirm("Are you sure you want to delete this photo?")) {
      setMemoryPhotos((prev) => {
        const updatedPhotos = prev.filter((_, index) => index !== indexToDelete);
        localStorage.setItem("sibling_memories_v2", JSON.stringify(updatedPhotos));
        
        setCurrentPhotoIndex((currentIndex) => 
          currentIndex >= updatedPhotos.length ? Math.max(0, updatedPhotos.length - 1) : currentIndex
        );
        
        return updatedPhotos;
      });
    }
  };
  
  useEffect(() => {
    const targetDate = new Date("2006-01-01T00:00:00"); 
    const interval = setInterval(() => {
      const now = new Date();
      const difference = now - targetDate;

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      setTimeTogether({ days, hours, minutes, seconds });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleScreenClick = (e) => {
    if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT' || e.target.closest('.envelope') || e.target.closest('.gift') || e.target.closest('.mini-env') || e.target.closest('.quiz-box') || e.target.closest('.scratch-card') || e.target.closest('.time-capsule-box')) return;
    
    const id = Date.now();
    const emojis = ["❤️", "✨", "💫", "🧸", "🍫"];
    const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
    
    const newNote = {
      id,
      x: e.clientX,
      y: e.clientY,
      emoji: randomEmoji
    };

    setFloatingNotes((prev) => [...prev, newNote]);

    setTimeout(() => {
      setFloatingNotes((prev) => prev.filter((note) => note.id !== id));
    }, 1000);
  };

  // Big Emotional Paragraph (Brother to Sister)
  const fullMessage =
    "Dearest Sister, looking back at our journey from childhood till today, every single memory we share feels like a precious treasure. From fighting over silly things and stealing each other's chocolates, to growing up and becoming each other's quiet support system, we have come such a long way. No matter how old we get, how busy life becomes, or how far apart we live, you will always be my safe place, my best friend, and the person who knows me inside out. Thank you for always covering up my mistakes, keeping my deepest secrets safe, and believing in me even when I didn't believe in myself. I know I don't say this often enough, but I am endlessly proud of the incredible woman you are, and I am so deeply blessed to have you as my sister. I promise to always stand by your side, protect you, and annoy you for the rest of our lives.";

  const [typedMessage, setTypedMessage] = useState("");

  useEffect(() => {
    if (!letterOpen) {
      setTypedMessage("");
      return;
    }

    let index = 0;
    const typing = setInterval(() => {
      index++;
      setTypedMessage(fullMessage.slice(0, index));
      if (index >= fullMessage.length) {
        clearInterval(typing);
      }
    }, 35);

    return () => clearInterval(typing);
  }, [letterOpen]);

  // Quiz Data
  const quizQuestions = [
    {
      question: "Who misses the other person more during long distance?",
      options: ["Obviously You! 🥺", "Definitely Me 🙋‍♂️", "Both of us equally ❤️"],
      correct: 2
    },
    {
      question: "What is our absolute best memory from our outings together? 🚗✨",
      options: ["The endless laughs & silly talks 😂", "Exploring places & food hunting 🍕", "Fighting over small things 🤭", "All of our crazy moments together! 💖"],
      correct: 3
    },
    {
      question: "Even though distance separates us, what remains true?",
      options: ["You'll always be my favorite sister ✨", "We are partners in crime forever 🤝", "All of the above! 💖"],
      correct: 2
    }
  ];

  const handleAnswerClick = (index) => {
    if (index === quizQuestions[quizStep].correct) {
      setQuizScore(quizScore + 1);
      setQuizFeedback("Correct! You know us too well! 🎉");
    } else {
      setQuizFeedback("Wrong! Expect a mini argument for this! 🥊");
    }

    setTimeout(() => {
      setQuizFeedback("");
      if (quizStep + 1 < quizQuestions.length) {
        setQuizStep(quizStep + 1);
      } else {
        setQuizFinished(true);
      }
    }, 1200);
  };

  // Download Certificate (Brother to Sister Perspective)
  const downloadCertificateCard = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 600;
    canvas.height = 400;
    const ctx = canvas.getContext("2d");

    const gradient = ctx.createLinearGradient(0, 0, 600, 400);
    gradient.addColorStop(0, "#fff8e8");
    gradient.addColorStop(1, "#f6e8c9");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#a96b20";
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, 560, 360);

    ctx.fillStyle = "#4c3022";
    ctx.font = "bold 22px Georgia";
    ctx.textAlign = "center";
    ctx.fillText("📜 OFFICIAL BEST SISTER CERTIFICATE", 300, 75);

    ctx.font = "14px Arial";
    ctx.fillText("Presented With All My Heart On Raksha Bandhan", 300, 110);

    ctx.font = "bold 18px Georgia";
    ctx.fillStyle = "#9b2720";
    ctx.fillText("To My Dearest Sister ❤️", 300, 170);

    ctx.font = "14px Arial";
    ctx.fillStyle = "#4c3022";
    ctx.fillText("Certified best sister, keeper of secrets, and my", 300, 220);
    ctx.fillText("lifelong partner in all silly fights and memories.", 300, 245);

    ctx.font = "italic 13px Georgia";
    ctx.fillText("With endless love, Your Brother ✨", 300, 310);

    const link = document.createElement("a");
    link.download = "Best_Sister_Certificate.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="app" onClick={handleScreenClick}>

      {floatingNotes.map((note) => (
        <span
          key={note.id}
          className="floating-click-note"
          style={{ left: note.x, top: note.y }}
        >
          {note.emoji}
        </span>
      ))}

      {/* HERO */}
      {!started ? (
        <section className="hero section">
          <div className="particles">
            {Array.from({ length: 35 }).map((_, i) => (
              <span key={i}></span>
            ))}
          </div>

          <div className="hero-rakhi">
            <img src="/assets/rakhi.png" alt="Beautiful Rakhi" />
          </div>

          <p className="eyebrow">MADE WITH ALL MY LOVE FOR YOU</p>
          <h1>Happy <span>Raksha Bandhan</span></h1>
          <p className="hero-description">
            To my dearest sister.<br />Thank you for filling my life with endless warmth and joy.
          </p>

          <button
            className="gold-button"
            onClick={() => {
              setStarted(true);
            }}
          >
            Open Your Surprise ✨
          </button>
        </section>
      ) : (
        <>
          {/* SIBLINGS SECTION */}
          <section className="siblings section">
            <div className="siblings-content">
              <p className="eyebrow">FOREVER & ALWAYS</p>
              <h2>Even miles apart,<br /><span>You'll always be my closest heart. 💖</span></h2>
              <p>No matter the distance between us, having a wonderful sister like you is the greatest blessing of my life.</p>
            </div>
            <img className="siblings-image" src="/assets/siblings.png" alt="Brother and Sister" />
          </section>

          {/* LIVE COUNTER SECTION */}
          <section className="counter-section section">
            <p className="eyebrow dark">SHARING LAUGHTER & SILLY FIGHTS FOR</p>
            <div className="counter-grid">
              <div className="counter-box">
                <h3>{timeTogether.days}</h3>
                <p>Days</p>
              </div>
              <div className="counter-box">
                <h3>{timeTogether.hours}</h3>
                <p>Hours</p>
              </div>
              <div className="counter-box">
                <h3>{timeTogether.minutes}</h3>
                <p>Minutes</p>
              </div>
              <div className="counter-box">
                <h3>{timeTogether.seconds}</h3>
                <p>Seconds</p>
              </div>
            </div>
          </section>

          {/* MEMORY TIMELINE & PHOTO UPLOAD */}
          <section className="memory section">
            <p className="eyebrow dark">OUR SPECIAL MEMORIES 📸</p>
            
            <div className="polaroid timeline-polaroid" style={{ position: 'relative' }}>
              <img src={memoryPhotos[currentPhotoIndex].src} alt="Childhood Memory Timeline" />
              <h3>{memoryPhotos[currentPhotoIndex].caption}</h3>
              <p>Memory {currentPhotoIndex + 1} of {memoryPhotos.length}</p>

              {/* Delete button (Appears only for uploaded real photos, i.e., index >= 3) */}
              {currentPhotoIndex >= 3 && (
                <button 
                  onClick={() => handleDeletePhoto(currentPhotoIndex)}
                  style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    background: '#ff4d4d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '50%',
                    width: '30px',
                    height: '30px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 5px rgba(0,0,0,0.3)',
                    zIndex: 10
                  }}
                  title="Delete this photo"
                >
                  ✕
                </button>
              )}

              <div className="timeline-buttons">
                <button 
                  onClick={() => setCurrentPhotoIndex((prev) => (prev > 0 ? prev - 1 : memoryPhotos.length - 1))}
                >
                  ◀ Prev
                </button>
                <button 
                  onClick={() => setCurrentPhotoIndex((prev) => (prev < memoryPhotos.length - 1 ? prev + 1 : 0))}
                >
                  Next ▶
                </button>
              </div>

              <label className="gold-button upload-photo-btn">
                {isUploading ? "Uploading to Cloud... ⏳" : "📷 Add Our Real Photo"}
                <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: "none" }} disabled={isUploading} />
              </label>
            </div>
          </section>

          {/* TIME CAPSULE */}
          <section className="capsule-section section">
            <p className="eyebrow">TIME CAPSULE</p>
            <h2>My Promise to You ⏳</h2>
            <div className="time-capsule-box">
              <p>Type a special promise for us that will be kept forever:</p>
              {!capsuleSaved ? (
                <>
                  <textarea 
                    rows="3" 
                    placeholder="Type your promise here..." 
                    value={capsuleInput}
                    onChange={(e) => setCapsuleInput(e.target.value)}
                  />
                  <button 
                    className="gold-button capsule-btn" 
                    onClick={() => { 
                      if(capsuleInput.trim()) {
                        localStorage.setItem("sibling_capsule_promise", capsuleInput);
                        localStorage.setItem("sibling_capsule_saved", "true");
                        setCapsuleSaved(true);
                      }
                    }}
                  >
                    Lock in Time Capsule 🔒
                  </button>
                </>
              ) : (
                <div>
                  <p className="capsule-success">✨ Locked forever! Your Promise:</p>
                  <p style={{ fontStyle: "italic", marginTop: "8px", fontWeight: "bold" }}>"{capsuleInput}"</p>
                  
                  {/* WhatsApp Share Button */}
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`Hey! Here is my Raksha Bandhan promise in the Time Capsule: "${capsuleInput}" ❤️`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "inline-block",
                      marginTop: "12px",
                      background: "#25D366",
                      color: "white",
                      padding: "8px 14px",
                      borderRadius: "6px",
                      textDecoration: "none",
                      fontSize: "13px",
                      fontWeight: "bold"
                    }}
                  >
                    💬 Send to Brother's WhatsApp 🚀
                  </a>
                  <br />

                  <button 
                    style={{ marginTop: "10px", background: "none", border: "1px solid #a96b20", padding: "4px 8px", cursor: "pointer", borderRadius: "4px", fontSize: "11px" }}
                    onClick={() => {
                      localStorage.removeItem("sibling_capsule_saved");
                      localStorage.removeItem("sibling_capsule_promise");
                      setCapsuleSaved(false);
                      setCapsuleInput("");
                    }}
                  >
                    Edit Promise ✍️
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* "OPEN WHEN..." MINI ENVELOPES */}
          <section className="open-when-section section">
            <p className="eyebrow">OPEN WHEN...</p>
            <h2>Secret Vaults for You</h2>
            <p className="tap-text">Tap an envelope to read a special note:</p>

            <div className="envelope-grid">
              {[
                { title: "Open when you miss our chats & silly talks 💭", msg: "Just drop a text or call me right away! No matter the distance, I'm always here for you ✨" },
                { title: "Open when you need someone to vent to 🎧", msg: "Tell me everything! I am all ears, even from miles away. You're never alone ❤️" },
                { title: "Open when you need a treat 🍫", msg: "Check the final gift box below for your surprise treat!" }
              ].map((item, idx) => (
                <div 
                  key={idx} 
                  className={`mini-env ${activeEnvelope === idx ? "active" : ""}`}
                  onClick={() => setActiveEnvelope(activeEnvelope === idx ? null : idx)}
                >
                  <h4>💌 {item.title}</h4>
                  {activeEnvelope === idx && <p className="mini-msg">{item.msg}</p>}
                </div>
              ))}
            </div>
          </section>

          {/* ENVELOPE / MAIN SECRET MESSAGE */}
          <section className="letter-section section">
            <p className="eyebrow">A SECRET MESSAGE</p>
            <div
              className={`envelope ${letterOpen ? "opened" : ""}`}
              onClick={() => setLetterOpen(!letterOpen)}
            >
              <img src="/assets/envelope.png" alt="Vintage Envelope" />
              <div className="letter-card">
                <h3>To My Sweet Sister ❤️</h3>
                <p className="typing-message">
                  {typedMessage}
                  {letterOpen && typedMessage.length < fullMessage.length && (
                    <span className="cursor">|</span>
                  )}
                </p>
                {typedMessage.length === fullMessage.length && (
                  <strong className="message-end">Happy Raksha Bandhan! ❤️</strong>
                )}
              </div>
            </div>
            <p className="tap-text">
              {letterOpen ? "A little letter, straight from my heart ❤️" : "Tap the envelope to open your letter"}
            </p>
          </section>

          {/* SIBLING QUIZ GAME */}
          <section className="quiz-section section">
            <p className="eyebrow">FUN LITTLE QUIZ</p>
            <h2>How Well Do We Know Each Other? 🎮</h2>

            <div className="quiz-box">
              {!quizFinished ? (
                <>
                  <h3>Question {quizStep + 1} of {quizQuestions.length}</h3>
                  <p className="quiz-question">{quizQuestions[quizStep].question}</p>
                  
                  <div className="quiz-options">
                    {quizQuestions[quizStep].options.map((opt, oIdx) => (
                      <button key={oIdx} className="quiz-opt-btn" onClick={() => handleAnswerClick(oIdx)}>
                        {opt}
                      </button>
                    ))}
                  </div>
                  {quizFeedback && <p className="quiz-feedback">{quizFeedback}</p>}
                </>
              ) : (
                <div className="quiz-result">
                  <h3>Quiz Completed! 🎉</h3>
                  <p>You scored {quizScore} / {quizQuestions.length}</p>
                  <p>Certified Best Sister in the whole universe! ❤️</p>
                </div>
              )}
            </div>
          </section>

          {/* GIFT / SCRATCH CARD SECTION */}
          <section className="gift-section section">
            <p className="eyebrow">YOUR SPECIAL RAKHI GIFT 🎁</p>

            {!isScratched ? (
              <div className="scratch-container">
                <p className="tap-text">Scratch / Tap the card below to reveal your surprise! 👇</p>
                <div className="scratch-card" onClick={() => setIsScratched(true)}>
                  <div className="scratch-cover">
                    <h3>✨ Scratch to Open Your Gift! ✨</h3>
                    <p>Tap here to reveal</p>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div
                  className={`gift ${giftOpenState ? "gift-opened" : ""}`}
                  onClick={() => setGiftOpenState(true)}
                >
                  <img src={giftOpenState ? "/assets/gift-open.png" : "/assets/gift.png"} alt="Gift Box" />
                </div>

                {!giftOpenState && (<p className="tap-text">Tap the gift box 🎁</p>)}

                {giftOpenState && (
                  <>
                    <div className="confetti">
                      {Array.from({ length: 70 }).map((_, i) => (<span key={i}></span>))}
                    </div>

                    <div className="balloons">
                      <span className="balloon balloon-red">🎈</span>
                      <span className="balloon balloon-yellow">🎈</span>
                      <span className="balloon balloon-blue">🎈</span>
                      <span className="balloon balloon-pink">🎈</span>
                      <span className="balloon balloon-green">🎈</span>
                      <span className="balloon balloon-purple">🎈</span>
                    </div>

                    <div className="gift-sparkles">✨ ✦ ✧ ✨ ✦ ✧ ✨</div>

                    <div className="cashback-container">
                      <div className="cashback">
                        <p className="surprise-text">SPECIAL RAKHI SURPRISE! 🎉</p>
                        <h2>₹2000</h2>
                        <h3>CASHBACK</h3>
                        <p>Happy Raksha Bandhan to my wonderful sister ❤️</p>
                      </div>

                      <div className="promise-voucher certificate-card">
                        <h4>📜 OFFICIAL BEST SISTER CERTIFICATE</h4>
                        <p><strong>Awarded To:</strong> My Dearest Sister</p>
                        <p>✨ Certified best sister, keeper of secrets, and my lifelong partner in all silly fights and memories.</p>
                        
                        <button className="gold-button download-btn" onClick={downloadCertificateCard}>
                          📥 Download Certificate
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default App;