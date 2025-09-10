import { useState } from 'react';

export default function Home() {
  const [screen, setScreen] = useState('main');
  const [soundOn, setSoundOn] = useState(true);
  const [score, setScore] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(10);
  const [gameData, setGameData] = useState(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState('');

  // Efek suaraa
  const correctSound = "https://www.soundjay.com/human/sounds/applause-01.mp3 ";
  const incorrectSound = "https://www.soundjay.com/buttons/sounds/button-10.mp3 ";
  const backgroundMusic = "https://www.soundjay.com/free-music/sounds/heart-of-the-sea-01.mp3 ";

  // level game dengan rentang kubus
  const levels = {
    easy: {
      cubeRange: { min: 1, max: 15 },
      operations: ['+', '-'],
      range: { min: 1, max: 25 }
    },
    medium: {
      cubeRange: { min: 16, max: 30 },
      operations: ['×', '÷'],
      range: { min: 1, max: 25 }
    },
    hard: {
      cubeRange: { min: 31, max: 40 },
      operations: ['+', '-', '×', '÷'],
      range: { min: 1, max: 100 }
    }
  };

  // Generate masalah Aritmatika
  const generateArithmeticProblem = (level) => {
  let problem = '';
  let answer = 0;
  let instruction = "Hitung hasil dari operasi matematika ini:";

  const replaceOperator = (op) => {
    if (op === '×') return '*';
    if (op === '÷') return '/';
    return op;
  };

  if (level === 'hard') {
    const ops = levels[level].operations;
    const op1 = ops[Math.floor(Math.random() * ops.length)];
    const op2 = ops[Math.floor(Math.random() * ops.length)];

    const a = Math.floor(Math.random() * 12) + 1;
    const b = Math.floor(Math.random() * 12) + 1;
    const c = Math.floor(Math.random() * 12) + 1;

    const op1Eval = replaceOperator(op1);
    const op2Eval = replaceOperator(op2);

    if (op1 === '×' || op1 === '÷') {
      problem = `${a} ${op1} ${b} ${op2} ${c}`;
      answer = eval(`${a} ${op1Eval} ${b} ${op2Eval} ${c}`);
    } else {
      problem = `${a} ${op1} (${b} ${op2} ${c})`;
      answer = eval(`${a} ${op1Eval} (${b} ${op2Eval} ${c})`);
    }
  } else {
    const ops = levels[level].operations;
    const op = ops[Math.floor(Math.random() * ops.length)];

    const a = Math.floor(Math.random() * (levels[level].range.max - levels[level].range.min)) + levels[level].range.min;
    const b = Math.floor(Math.random() * (levels[level].range.max - levels[level].range.min)) + levels[level].range.min;

    const opEval = replaceOperator(op);

    problem = `${a} ${op} ${b}`;
    answer = eval(`${a} ${opEval} ${b}`);
  }

  return { problem, answer, instruction };
};


  // menampilkan berapa gambar yang akan ditampilkan disoalnyaa
  const generateCubeProblem = (level) => {
    const { min, max } = levels[level].cubeRange;
    let rows, columns, layers;
    
    if (level === 'easy') {
      columns = Math.floor(Math.random() * 4) + 5; // 5-8 columns
      rows = 1;
      layers = 1;
    } else if (level === 'medium') {
      columns = Math.floor(Math.random() * 3) + 4; // 4-6 columns
      rows = Math.floor(Math.random() * 2) + 2; // 2-3 rows
      layers = 2;
    } else {
      columns = Math.floor(Math.random() * 3) + 3; // 4-6 columns
      rows = Math.floor(Math.random() * 2) + 3; // 3-4 rows
      layers = 3;
    }
    
    let total = rows * columns * layers;
    while (total < min || total > max) {
      if (total < min) {
        if (columns < 8) columns++;
        else layers++;
      } else if (total > max) {
        if (columns > 4) columns--;
        else layers--;
      }
      total = rows * columns * layers;
    }
    
    const cubes = [];
    for (let l = 0; l < layers; l++) {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < columns; c++) {
          cubes.push({
            id: `${l}-${r}-${c}`,
            position: { layer: l, row: r, column: c }
          });
        }
      }
    }
    
    return { cubes, total };
  };

  // Mengatasi (pengiriman) Jawaban yang diInput
  const handleAnswerSubmit = () => {
    if (!userAnswer.trim()) return;
    
    const userValue = gameData.type === 'cubes' 
      ? parseInt(userAnswer) 
      : gameData.type === 'arithmetic' && gameData.level === 'binary'
        ? userAnswer.trim()
        : parseInt(userAnswer);
    
    const correctValue = gameData.type === 'cubes' 
      ? gameData.problems[currentQuestion].total 
      : parseInt(gameData.problems[currentQuestion].answer);
    
    if (userValue === correctValue) {
      setScore(score + 1);
      setFeedback("Yeyy kamu Benar! 🎉");
      playSound(correctSound);
    } else {
      setFeedback(`Jawaban Salah!  Jawaban yang benar adalah: ${correctValue}`);
      playSound(incorrectSound);
    }
    
    setTimeout(() => {
      setFeedback('');
      setUserAnswer('');
      
      if (currentQuestion < totalQuestions - 1) {
        setCurrentQuestion(currentQuestion + 1);
      } else {
        setScreen('results');
      }
    }, 2000);
  };

  // Putar efek suara
  const playSound = (soundUrl) => {
    if (soundOn) {
      const audio = new Audio(soundUrl);
      audio.play();
    }
  };

  // Start game(mulai gameeenyaaaa)
  const startGame = (gameType, level) => {
    let problems = [];
    
    if (gameType === 'arithmetic') {
      for (let i = 0; i < totalQuestions; i++) {
        problems.push(generateArithmeticProblem(level));
      }
    } else if (gameType === 'cubes') {
      for (let i = 0; i < totalQuestions; i++) {
        problems.push(generateCubeProblem(level));
      }
    }
    
    setGameData({
      type: gameType,
      level,
      problems
    });
    
    setScore(0);
    setCurrentQuestion(0);
    setScreen('game');
  };

  return (
    <div className="min-h-screen bg-pink-50">
      {/* Background music */}
      {soundOn && (
        <audio autoPlay loop>
          <source src={backgroundMusic} type="audio/mp3" />
        </audio>
      )}

      {/* Tampilan Score */}
      {screen === 'game' && (
        <div className="fixed top-40 right-300 bg-pink-300 text-white font-bold px-4 py-2 rounded-full shadow-md z-10">
          Skor: {score}
        </div>
      )}

      {/* Kembali ke-- main menu button */}
      {screen === 'game' && (
        <button
          onClick={() => setScreen('main')}
          className="fixed top-4 right-4 bg-pink-200 p-2 rounded-full shadow-md focus:outline-none hover:bg-pink-300 transition duration-300"
          aria-label="Kembali ke menu utama"
        >
          <svg className="w-6 h-6 text-pink-700" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" />
          </svg>
        </button>
      )}

      {/* Sound toggle */}
      {screen !== 'main' && (
        <button
          onClick={() => setSoundOn(!soundOn)}
          className="fixed top-4 right-4 bg-pink-200 p-2 rounded-full shadow-md focus:outline-none hover:bg-pink-300 transition duration-300"
          aria-label={soundOn ? "Matikan suara" : "Nyalakan suara"}
        >
          <svg className="w-6 h-6 text-pink-700" fill="currentColor" viewBox="0 0 20 20">
            {soundOn ? (
              <path d="M9 2a1 1 0 00-2 0v15a1 1 0 002 0V2z" />
            ) : (
              <path d="M10 2a8 8 0 00-8 8v4a8 8 0 008 8h8a8 8 0 008-8V6a8 8 0 00-8-8h-8zm0 2h8a6 6 0 016 6v4a6 6 0 01-6 6H10a6 6 0 01-6-6V6a6 6 0 016-6z" />
            )}
          </svg>
        </button>
      )}

      {/* Tampilan Main Menu  */}
      {screen === 'main' && (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
          <h1 className="text-4xl font-bold text-pink-700 mb-8">Matematika Seru</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-md">
            <button
              onClick={() => setScreen('arithmetic-select')}
              className="bg-pink-300 hover:bg-pink-400 text-white font-bold py-4 px-6 rounded-lg shadow-lg transition duration-300 transform hover:scale-105"
            >
              Latihan Aritmatika🧮
            </button>
            
            <button
              onClick={() => setScreen('cube-select')}
              className="bg-pink-300 hover:bg-pink-400 text-white font-bold py-4 px-6 rounded-lg shadow-lg transition duration-300 transform hover:scale-105"
            >
              Hitung Kubus🎲
            </button>
          </div>
        </div>
      )}

      {/* Tampilan (Pilih) Arithmetika Level  */}
      {screen === 'arithmetic-select' && (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
          <h2 className="text-3xl font-bold text-pink-700 mb-8">Pilih Level Aritmatika 🔢</h2>
          
          <div className="grid grid-cols-1 gap-6 w-full max-w-md">
            <button
              onClick={() => startGame('arithmetic', 'easy')}
              className="bg-pink-300 hover:bg-pink-400 text-white font-bold py-4 px-6 rounded-lg shadow-lg transition duration-300 transform hover:scale-105"
            >
              Mudah (+ -)
            </button>
            
            <button
              onClick={() => startGame('arithmetic', 'medium')}
              className="bg-pink-300 hover:bg-pink-400 text-white font-bold py-4 px-6 rounded-lg shadow-lg transition duration-300 transform hover:scale-105"
            >
              Sedang (× ÷)
            </button>
            
            <button
              onClick={() => startGame('arithmetic', 'hard')}
              className="bg-pink-300 hover:bg-pink-400 text-white font-bold py-4 px-6 rounded-lg shadow-lg transition duration-300 transform hover:scale-105"
            >
              Sulit (+ - × ÷)
            </button>
            
          {/* slider jumlah soal yang ingin di kerjakan user */}
            <div className="mb-6">
              <label className="block text-pink-700 font-medium mb-2">
                Jumlah Soal:
              </label>
              <div className="flex items-center">
                <span className="mr-2 bg-green-200 px-3 py-1 rounded-full text-green-800 font-medium">
                  {totalQuestions}
                </span>
                <input
                  type="range"
                  min="1"
                  max="50"
                  value={totalQuestions}
                  onChange={(e) => setTotalQuestions(parseInt(e.target.value))}
                  className="w-full ml-2"
                />
              </div>
            </div>

            <button
              onClick={() => setScreen('main')}
              className="bg-pink-100 hover:bg-pink-200 text-pink-800 font-bold py-2 px-4 rounded-lg shadow-md mt-4"
            >
              👈🏼Kembali
            </button>
          </div>
        </div>
      )}

      {/* Tampilan (pilih) Cube Game Level  */}
      {screen === 'cube-select' && (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
          <h2 className="text-3xl font-bold text-pink-700 mb-8">Pilih Level Kubus 🎲</h2>
          
          <div className="grid grid-cols-1 gap-6 w-full max-w-md">
            <button
              onClick={() => startGame('cubes', 'easy')}
              className="bg-pink-300 hover:bg-pink-400 text-white font-bold py-4 px-6 rounded-lg shadow-lg transition duration-300 transform hover:scale-105"
            >
              Mudah
            </button>
            
            <button
              onClick={() => startGame('cubes', 'medium')}
              className="bg-pink-300 hover:bg-pink-400 text-white font-bold py-4 px-6 rounded-lg shadow-lg transition duration-300 transform hover:scale-105"
            >
              Sedang
            </button>
            
            <button
              onClick={() => startGame('cubes', 'hard')}
              className="bg-pink-300 hover:bg-pink-400 text-white font-bold py-4 px-6 rounded-lg shadow-lg transition duration-300 transform hover:scale-105"
            >
              Sulit
            </button>
            
                     {/* slider jumlah soal kubus yang ingin di kerjakan user */}
            <div className="mb-6">
              <label className="block text-pink-700 font-medium mb-2">
                Jumlah Soal:
              </label>
              <div className="flex items-center">
                <span className="mr-2 bg-green-200 px-3 py-1 rounded-full text-green-800 font-medium">
                  {totalQuestions}
                </span>
                <input
                  type="range"
                  min="1"
                  max="35"
                  value={totalQuestions}
                  onChange={(e) => setTotalQuestions(parseInt(e.target.value))}
                  className="w-full ml-2"
                />
              </div>
            </div>

            <button
              onClick={() => setScreen('main')}
              className="bg-pink-100 hover:bg-pink-200 text-pink-800 font-bold py-2 px-4 rounded-lg shadow-md mt-4"
            >
              👈🏼Kembali
            </button>
          </div>
        </div>
      )}


      {/* Tampilan Game  */}
      {screen === 'game' && gameData && (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
          <div className="w-full max-w-md bg-white rounded-lg shadow-xl p-10">


            <div className="flex justify-between items-center mb-6">
              <p className="text-pink-700 font-semibold">
                Soal {currentQuestion + 1} dari {totalQuestions}
              </p>
              <div className="bg-pink-200 px-3 py-1 rounded-full text-pink-800 font-medium">
                Level: {gameData.level}
              </div>
            </div>
            
            {gameData.type === 'arithmetic' && (
              <div className="mb-8">
                <h3 className="text-xl font-bold text-pink-600 mb-4">
                  {gameData.problems[currentQuestion].instruction}
                </h3>
                
                <div className="text-2xl text-center text-pink-700 font-bold mb-8 p-4 bg-pink-50 rounded-lg">
                  {gameData.problems[currentQuestion].problem}
                </div>
                
                <div className="mb-6">
                  <label className="block text-pink-700 font-medium mb-2">
                    Jawaban Anda:
                  </label>
                  <input
                    type="number"
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    className="w-full p-3 border-2 border-pink-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400"
                    placeholder="Masukkan hasil perhitungan"
                  />
                </div>
              </div>
            )}
            
            {gameData.type === 'cubes' && (
              <div className="mb-8">
                <h3 className="text-xl font-bold text-pink-600 mb-4">
                  {gameData.problems[currentQuestion].instruction}
                </h3>
                
                <div className="relative w-full h-40 mb-6 bg-pink-400 rounded-lg overflow-hidden">
                  <div className="flex flex-wrap gap-2 p-2 min-w-full">
                    {gameData.problems[currentQuestion].cubes.map(cube => (
                      <img 
                        key={cube.id}
                        src="https://images.rawpixel.com/image_png_800/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvdjEwNjktZWxlbWVudHMtMDA5LnBuZw.png" // menyesuaikan dgn url gambar kubus 2D 
                        alt="Kubus"
                        className="w-8 h-8"
                      />
                    ))}
                  </div>
                </div>
                
                <div className="mb-6">
                  <label className="block text-pink-700 font-medium mb-2">
                    Jumlah kubus yang terlihat:
                  </label>
                  <input
                    type="number"
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    className="w-full p-3 border-2 border-pink-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400"
                    placeholder="Masukkan jumlah kubus"
                  />
                </div>
              </div>
            )}

            {/* Feedback */}
            {feedback && (
              <div className={`mb-6 p-3 rounded-lg text-white ${
                feedback.includes('Benar') ? 'bg-green-500' : 'bg-red-500'
              }`}>
                <p className="text-center">{feedback}</p>
              </div>
            )}

            <div className="flex justify-between">
              <button
                onClick={() => setScreen('main')}
                className="bg-pink-100 hover:bg-pink-200 text-pink-800 font-bold py-2 px-4 rounded-lg shadow-md"
              >
                Kembali ke Menu
              </button>
              
              <button
                onClick={handleAnswerSubmit}
                disabled={!userAnswer.trim()}
                className={`py-3 px-6 rounded-lg font-bold text-white transition duration-300 ${
                  userAnswer.trim() 
                    ? 'bg-pink-500 hover:bg-pink-600' 
                    : 'bg-pink-300 cursor-not-allowed'
                }`}
              >
                Periksa Jawaban
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tampilan hasil keseluruham mainnyaa */}
      {screen === 'results' && (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
          <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full">
            <h2 className="text-3xl font-bold text-pink-700 text-center mb-6">Hasil Akhir</h2>
            
            <div className="text-center mb-8">
              <p className="text-xl text-pink-600 mb-2">Skor Anda:</p>
              <p className="text-5xl font-bold text-pink-500">{score}/{totalQuestions}</p>
              
              <div className="mt-6">
                {score === totalQuestions ? (
                  <p className="text-green-600 font-bold">Sempurna! 🎉</p>
                ) : score >= totalQuestions * 0.7 ? (
                  <p className="text-blue-600 font-bold">Hebat! 👏</p>
                ) : (
                  <p className="text-yellow-600 font-bold">Tetap Semangat! 💪</p>
                )}
              </div>
            </div>
            
            <button
              onClick={() => setScreen('main')}
              className="bg-pink-300 hover:bg-pink-400 text-white font-bold w-full py-3 px-6 rounded-lg shadow-lg transition duration-300"
            >
              Kembali ke Menu Utama
            </button>
          </div>
        </div>
      )}
    </div>
  );
}