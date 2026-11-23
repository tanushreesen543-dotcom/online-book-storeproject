const entries = {
  Fantasy: ["The Hobbit|J.R.R. Tolkien", "A Game of Thrones|George R.R. Martin", "The Name of the Wind|Patrick Rothfuss", "Mistborn|Brandon Sanderson", "The Way of Kings|Brandon Sanderson", "The Lion, the Witch and the Wardrobe|C.S. Lewis", "Eragon|Christopher Paolini", "The Priory of the Orange Tree|Samantha Shannon", "The Lies of Locke Lamora|Scott Lynch", "Jonathan Strange & Mr Norrell|Susanna Clarke"],
  Mystery: ["The Murder of Roger Ackroyd|Agatha Christie", "Gone Girl|Gillian Flynn", "The Girl with the Dragon Tattoo|Stieg Larsson", "The Big Sleep|Raymond Chandler", "In the Woods|Tana French", "The Thursday Murder Club|Richard Osman", "The Guest List|Lucy Foley", "Magpie Murders|Anthony Horowitz", "The Woman in White|Wilkie Collins", "The Moonstone|Wilkie Collins"],
  Adventure: ["Treasure Island|Robert Louis Stevenson", "The Lost World|Arthur Conan Doyle", "Around the World in Eighty Days|Jules Verne", "The Three Musketeers|Alexandre Dumas", "Life of Pi|Yann Martel", "The Call of the Wild|Jack London", "Into the Wild|Jon Krakauer", "The Count of Monte Cristo|Alexandre Dumas", "Robinson Crusoe|Daniel Defoe", "The Adventures of Huckleberry Finn|Mark Twain"],
  Magic: ["The Night Circus|Erin Morgenstern", "The Once and Future Witches|Alix E. Harrow", "A Discovery of Witches|Deborah Harkness", "The House in the Cerulean Sea|TJ Klune", "Uprooted|Naomi Novik", "Spinning Silver|Naomi Novik", "The Magicians|Lev Grossman", "The Ten Thousand Doors of January|Alix E. Harrow", "The Invisible Life of Addie LaRue|V.E. Schwab", "The City of Brass|S.A. Chakraborty"],
  History: ["Sapiens|Yuval Noah Harari", "Guns, Germs, and Steel|Jared Diamond", "The Silk Roads|Peter Frankopan", "The Wright Brothers|David McCullough", "SPQR|Mary Beard", "The Diary of a Young Girl|Anne Frank", "Team of Rivals|Doris Kearns Goodwin", "The Rise and Fall of the Third Reich|William L. Shirer", "A People's History of the United States|Howard Zinn", "The Splendid and the Vile|Erik Larson"],
  Romance: ["Pride and Prejudice|Jane Austen", "Jane Eyre|Charlotte Bronte", "The Notebook|Nicholas Sparks", "Me Before You|Jojo Moyes", "The Love Hypothesis|Ali Hazelwood", "Book Lovers|Emily Henry", "The Hating Game|Sally Thorne", "Red, White & Royal Blue|Casey McQuiston", "Outlander|Diana Gabaldon", "The Time Traveler's Wife|Audrey Niffenegger"],
  Education: ["The Elements of Style|William Strunk Jr.", "A Mind for Numbers|Barbara Oakley", "Make It Stick|Peter C. Brown", "The Art of Learning|Josh Waitzkin", "How Learning Works|Susan A. Ambrose", "Teach Like a Champion|Doug Lemov", "Mindset|Carol S. Dweck", "The First Days of School|Harry K. Wong", "Why Don't Students Like School?|Daniel T. Willingham", "Visible Learning|John Hattie"],
  "Kids Books": ["Charlotte's Web|E.B. White", "Matilda|Roald Dahl", "The Very Hungry Caterpillar|Eric Carle", "Where the Wild Things Are|Maurice Sendak", "The Gruffalo|Julia Donaldson", "Diary of a Wimpy Kid|Jeff Kinney", "The Tale of Peter Rabbit|Beatrix Potter", "The Wind in the Willows|Kenneth Grahame", "The Phantom Tollbooth|Norton Juster", "Coraline|Neil Gaiman"],
  Novels: ["To Kill a Mockingbird|Harper Lee", "1984|George Orwell", "The Great Gatsby|F. Scott Fitzgerald", "The Kite Runner|Khaled Hosseini", "The Alchemist|Paulo Coelho", "Beloved|Toni Morrison", "The Book Thief|Markus Zusak", "A Thousand Splendid Suns|Khaled Hosseini", "The God of Small Things|Arundhati Roy", "The Handmaid's Tale|Margaret Atwood"],
  Science: ["A Brief History of Time|Stephen Hawking", "Cosmos|Carl Sagan", "The Selfish Gene|Richard Dawkins", "The Gene|Siddhartha Mukherjee", "The Emperor of All Maladies|Siddhartha Mukherjee", "Silent Spring|Rachel Carson", "The Sixth Extinction|Elizabeth Kolbert", "Astrophysics for People in a Hurry|Neil deGrasse Tyson", "The Immortal Life of Henrietta Lacks|Rebecca Skloot", "The Body|Bill Bryson"],
  Technology: ["Clean Code|Robert C. Martin", "The Pragmatic Programmer|Andrew Hunt", "Designing Data-Intensive Applications|Martin Kleppmann", "Don't Make Me Think|Steve Krug", "The Phoenix Project|Gene Kim", "Hooked|Nir Eyal", "The Innovators|Walter Isaacson", "The Code Book|Simon Singh", "Algorithms to Live By|Brian Christian", "The Lean Startup|Eric Ries"],
  "Self Development": ["Atomic Habits|James Clear", "The 7 Habits of Highly Effective People|Stephen R. Covey", "Deep Work|Cal Newport", "The Power of Now|Eckhart Tolle", "Think and Grow Rich|Napoleon Hill", "Daring Greatly|Brene Brown", "Grit|Angela Duckworth", "Essentialism|Greg McKeown", "The Mountain Is You|Brianna Wiest", "Man's Search for Meaning|Viktor E. Frankl"],
  Horror: ["Dracula|Bram Stoker", "Frankenstein|Mary Shelley", "The Shining|Stephen King", "It|Stephen King", "The Haunting of Hill House|Shirley Jackson", "The Exorcist|William Peter Blatty", "Bird Box|Josh Malerman", "Mexican Gothic|Silvia Moreno-Garcia", "The Only Good Indians|Stephen Graham Jones", "The Turn of the Screw|Henry James"],
  Thriller: ["The Silent Patient|Alex Michaelides", "The Girl on the Train|Paula Hawkins", "The Da Vinci Code|Dan Brown", "The Bourne Identity|Robert Ludlum", "Before I Go to Sleep|S.J. Watson", "Shutter Island|Dennis Lehane", "The Couple Next Door|Shari Lapena", "I Am Pilgrim|Terry Hayes", "The Reversal|Michael Connelly", "The Chain|Adrian McKinty"],
  Business: ["Zero to One|Peter Thiel", "Good to Great|Jim Collins", "The Hard Thing About Hard Things|Ben Horowitz", "Start with Why|Simon Sinek", "The Psychology of Money|Morgan Housel", "The Intelligent Investor|Benjamin Graham", "Blue Ocean Strategy|W. Chan Kim", "Measure What Matters|John Doerr", "The E-Myth Revisited|Michael E. Gerber", "Never Split the Difference|Chris Voss"],

  "Harry Potter": [
    "Harry Potter and the Philosopher's Stone|J.K. Rowling",
    "Harry Potter and the Chamber of Secrets|J.K. Rowling",
    "Harry Potter and the Prisoner of Azkaban|J.K. Rowling",
    "Harry Potter and the Goblet of Fire|J.K. Rowling",
    "Harry Potter and the Order of the Phoenix|J.K. Rowling",
    "Harry Potter and the Half-Blood Prince|J.K. Rowling",
    "Harry Potter and the Deathly Hallows|J.K. Rowling"
  ],
  "Disney Princess": [
    "Cinderella|Charles Perrault",
    "Snow White|Brothers Grimm",
    "Sleeping Beauty|Charles Perrault",
    "Beauty and the Beast|Gabrielle-Suzanne Barbot de Villeneuve",
    "The Little Mermaid|Hans Christian Andersen",
    "Rapunzel|Brothers Grimm",
    "The Princess and the Frog|E.D. Baker",
    "Aladdin|Traditional Tale",
    "Mulan|Traditional Tale",
    "Pocahontas|Disney Storybook",
    "Brave|Disney Storybook",
    "Frozen|Disney Storybook",
    "Moana|Disney Storybook",
    "The Princess Diaries|Meg Cabot",
    "The Swan Princess|Traditional Tale"
  ],
  "Fairy Tales": [
    "Alice's Adventures in Wonderland|Lewis Carroll",
    "Through the Looking-Glass|Lewis Carroll",
    "Peter Pan|J.M. Barrie",
    "Pinocchio|Carlo Collodi",
    "The Wonderful Wizard of Oz|L. Frank Baum",
    "The Snow Queen|Hans Christian Andersen",
    "The Ugly Duckling|Hans Christian Andersen",
    "The Little Match Girl|Hans Christian Andersen",
    "The Twelve Dancing Princesses|Brothers Grimm",
    "The Frog Prince|Brothers Grimm",
    "Hansel and Gretel|Brothers Grimm",
    "Little Red Riding Hood|Charles Perrault",
    "Puss in Boots|Charles Perrault",
    "Rumpelstiltskin|Brothers Grimm",
    "The Elves and the Shoemaker|Brothers Grimm",
    "The Golden Goose|Brothers Grimm",
    "The Princess and the Pea|Hans Christian Andersen",
    "The Emperor's New Clothes|Hans Christian Andersen",
    "The Pied Piper of Hamelin|Robert Browning",
    "The Enchanted Castle|E. Nesbit"
  ],
  "Fantasy & Magic": [
    "The Golden Compass|Philip Pullman",
    "The Subtle Knife|Philip Pullman",
    "The Amber Spyglass|Philip Pullman",
    "The Magician's Nephew|C.S. Lewis",
    "Prince Caspian|C.S. Lewis",
    "The Voyage of the Dawn Treader|C.S. Lewis",
    "The Silver Chair|C.S. Lewis",
    "The Last Battle|C.S. Lewis",
    "The Graveyard Book|Neil Gaiman",
    "Stardust|Neil Gaiman",
    "Neverwhere|Neil Gaiman",
    "Howl's Moving Castle|Diana Wynne Jones",
    "Castle in the Air|Diana Wynne Jones",
    "The Enchanted Forest Chronicles|Patricia C. Wrede",
    "The School for Good and Evil|Soman Chainani",
    "The Last Unicorn|Peter S. Beagle",
    "The Dark Is Rising|Susan Cooper",
    "The Amulet of Samarkand|Jonathan Stroud",
    "The Golden Key|George MacDonald",
    "The Princess Bride|William Goldman"
  ],
  "Kids Story Books": [
    "The BFG|Roald Dahl",
    "Fantastic Mr Fox|Roald Dahl",
    "James and the Giant Peach|Roald Dahl",
    "The Witches|Roald Dahl",
    "The Magic Faraway Tree|Enid Blyton",
    "The Enchanted Wood|Enid Blyton",
    "The Secret Seven|Enid Blyton",
    "The Famous Five|Enid Blyton",
    "Pippi Longstocking|Astrid Lindgren",
    "Winnie-the-Pooh|A.A. Milne",
    "The House at Pooh Corner|A.A. Milne",
    "The Railway Children|E. Nesbit",
    "Five Children and It|E. Nesbit",
    "The Little Prince|Antoine de Saint-Exupery",
    "Anne of Green Gables|L.M. Montgomery"
  ],
  "Adventure Stories": [
    "The Jungle Book|Rudyard Kipling",
    "Kidnapped|Robert Louis Stevenson",
    "The Swiss Family Robinson|Johann David Wyss",
    "The Coral Island|R.M. Ballantyne",
    "The Mysterious Island|Jules Verne",
    "Journey to the Center of the Earth|Jules Verne",
    "Twenty Thousand Leagues Under the Sea|Jules Verne",
    "The Red Badge of Courage|Stephen Crane",
    "The Black Arrow|Robert Louis Stevenson",
    "The Adventures of Tom Sawyer|Mark Twain"
  ],
  "Classic Mysteries": [
    "The Hound of the Baskervilles|Arthur Conan Doyle",
    "A Study in Scarlet|Arthur Conan Doyle",
    "The Sign of Four|Arthur Conan Doyle",
    "The Secret of the Old Clock|Carolyn Keene",
    "The Mystery of the Blue Train|Agatha Christie"
  ],
  "Classic Novels": [
    "Little Women|Louisa May Alcott",
    "The Secret Garden|Frances Hodgson Burnett",
    "Black Beauty|Anna Sewell",
    "Anne of Avonlea|L.M. Montgomery",
    "The Adventures of Sherlock Holmes|Arthur Conan Doyle",
    "David Copperfield|Charles Dickens",
    "Oliver Twist|Charles Dickens",
    "A Christmas Carol|Charles Dickens"
  ]

};

const icons = { Fantasy: "🦄", Mystery: "🔎", Adventure: "🗺️", Magic: "✨", History: "📜", Romance: "💗", Education: "🎓", "Kids Books": "🧸", Novels: "📖", Science: "🔬", Technology: "💻", "Self Development": "🧠", Horror: "👻", Thriller: "⚡", Business: "💼", "Harry Potter": "⚡",  "Disney Princess": "👑","Fairy Tales": "🧚","Fantasy & Magic": "✨","Kids Story Books": "🧸","Adventure Stories": "🗺️","Classic Mysteries": "🔎","Classic Novels": "📚"};

export const categories = Object.keys(entries).map((name) => ({ name, icon: icons[name] }));
export const booksByCategory = Object.fromEntries(Object.entries(entries).map(([category, books]) => [category, books.map((entry, index) => {
  const [title, author] = entry.split("|");
  return { id: `${category}-${index + 1}`, title, author, category, emoji: icons[category], price: `₹${249 + index * 35}`, rating: "★★★★★", description: `${title} is a standout ${category.toLowerCase()} book by ${author}.` };
})]));
