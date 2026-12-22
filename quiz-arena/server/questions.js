// answer = index into options. Options are shuffled per game in game.js.
export const QUESTIONS = [
  // Science
  { category: 'Science', q: 'What is the chemical symbol for gold?', options: ['Ag', 'Au', 'Gd', 'Go'], answer: 1 },
  { category: 'Science', q: 'Which planet is known as the Red Planet?', options: ['Venus', 'Jupiter', 'Mars', 'Mercury'], answer: 2 },
  { category: 'Science', q: 'Which organelle is called the powerhouse of the cell?', options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Golgi body'], answer: 1 },
  { category: 'Science', q: 'Roughly how fast does light travel in a vacuum?', options: ['3,000 km/s', '30,000 km/s', '300,000 km/s', '3,000,000 km/s'], answer: 2 },
  { category: 'Science', q: 'Which gas makes up most of Earth\'s atmosphere?', options: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Argon'], answer: 1 },
  { category: 'Science', q: 'What is the hardest naturally occurring substance?', options: ['Quartz', 'Steel', 'Diamond', 'Topaz'], answer: 2 },
  { category: 'Science', q: 'How many bones does an adult human body have?', options: ['186', '206', '226', '256'], answer: 1 },
  { category: 'Science', q: 'What is the SI unit of force?', options: ['Joule', 'Pascal', 'Watt', 'Newton'], answer: 3 },
  // Tech
  { category: 'Tech', q: 'What does HTML stand for?', options: ['HyperText Markup Language', 'HighText Machine Language', 'HyperTool Multi Language', 'Home Text Markup Language'], answer: 0 },
  { category: 'Tech', q: 'Who created the Linux kernel?', options: ['Bill Gates', 'Linus Torvalds', 'Dennis Ritchie', 'Tim Berners-Lee'], answer: 1 },
  { category: 'Tech', q: 'Which of these is NOT a JavaScript framework or library?', options: ['React', 'Angular', 'Django', 'Vue'], answer: 2 },
  { category: 'Tech', q: 'What is the default port for HTTPS?', options: ['80', '443', '8080', '22'], answer: 1 },
  { category: 'Tech', q: 'Which Git command records staged changes in the local repository?', options: ['git push', 'git commit', 'git fetch', 'git clone'], answer: 1 },
  { category: 'Tech', q: 'Which data structure follows Last-In, First-Out order?', options: ['Queue', 'Stack', 'Heap', 'Graph'], answer: 1 },
  { category: 'Tech', q: 'What does CSS stand for?', options: ['Creative Style Sheets', 'Computer Style Syntax', 'Cascading Style Sheets', 'Colorful Style Scripts'], answer: 2 },
  { category: 'Tech', q: 'What is the time complexity of binary search on a sorted array?', options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'], answer: 1 },
  // Geography
  { category: 'Geography', q: 'What is the capital of Australia?', options: ['Sydney', 'Melbourne', 'Canberra', 'Perth'], answer: 2 },
  { category: 'Geography', q: 'Which is the largest ocean on Earth?', options: ['Atlantic', 'Indian', 'Arctic', 'Pacific'], answer: 3 },
  { category: 'Geography', q: 'In which country is the city of Marrakesh?', options: ['Egypt', 'Morocco', 'Tunisia', 'Turkey'], answer: 1 },
  { category: 'Geography', q: 'What is the capital of Canada?', options: ['Toronto', 'Vancouver', 'Ottawa', 'Montreal'], answer: 2 },
  { category: 'Geography', q: 'Mount Everest lies on the border of Nepal and which country?', options: ['India', 'Bhutan', 'China', 'Pakistan'], answer: 2 },
  { category: 'Geography', q: 'What is the smallest country in the world by area?', options: ['Monaco', 'Vatican City', 'San Marino', 'Liechtenstein'], answer: 1 },
  { category: 'Geography', q: 'Which river flows through the city of Vijayawada?', options: ['Godavari', 'Krishna', 'Kaveri', 'Tungabhadra'], answer: 1 },
  { category: 'Geography', q: 'What is the largest hot desert in the world?', options: ['Gobi', 'Kalahari', 'Arabian', 'Sahara'], answer: 3 },
  // General
  { category: 'General', q: 'How many continents are there?', options: ['5', '6', '7', '8'], answer: 2 },
  { category: 'General', q: 'Who painted the Mona Lisa?', options: ['Michelangelo', 'Leonardo da Vinci', 'Raphael', 'Van Gogh'], answer: 1 },
  { category: 'General', q: 'What is the currency of Japan?', options: ['Won', 'Yuan', 'Yen', 'Ringgit'], answer: 2 },
  { category: 'General', q: 'How many sides does a hexagon have?', options: ['5', '6', '7', '8'], answer: 1 },
  { category: 'General', q: 'Who wrote "Romeo and Juliet"?', options: ['Charles Dickens', 'Jane Austen', 'William Shakespeare', 'Mark Twain'], answer: 2 },
  { category: 'General', q: 'Which festival is known as the Festival of Lights?', options: ['Holi', 'Diwali', 'Pongal', 'Onam'], answer: 1 },
  { category: 'General', q: 'What is the largest mammal on Earth?', options: ['African elephant', 'Blue whale', 'Giraffe', 'Hippopotamus'], answer: 1 },
  { category: 'General', q: 'Which is the fastest land animal?', options: ['Lion', 'Pronghorn', 'Cheetah', 'Greyhound'], answer: 2 },
];

export const CATEGORIES = [...new Set(QUESTIONS.map((q) => q.category))];
