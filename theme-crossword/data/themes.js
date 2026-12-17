(function (root) {
  'use strict';

  // One crossword per theme. Each theme has three levels that grow in
  // difficulty, from starter A1 words to intermediate B1 words.
  const THEMES = [
    {
      id: 'jobs',
      name: 'Jobs',
      icon: '👷',
      description: 'People and the work they do.',
      levels: [
        {
          level: 1,
          name: 'Starter',
          cefr: 'A1',
          words: [
            { word: 'TEACHER', clue: 'A person who helps students learn.' },
            { word: 'DOCTOR', clue: 'A person who treats sick people.' },
            { word: 'FARMER', clue: 'A person who grows crops or keeps animals.' },
            { word: 'DRIVER', clue: 'A person who operates a car, bus, or truck.' },
            { word: 'COOK', clue: 'A person who prepares food.' },
            { word: 'NURSE', clue: 'A person who cares for patients.' }
          ]
        },
        {
          level: 2,
          name: 'Elementary',
          cefr: 'A2',
          words: [
            { word: 'ENGINEER', clue: 'A person who designs machines or structures.' },
            { word: 'ARTIST', clue: 'A person who creates paintings or drawings.' },
            { word: 'LAWYER', clue: 'A person who gives legal advice.' },
            { word: 'PILOT', clue: 'A person who flies an aircraft.' },
            { word: 'WAITER', clue: 'A person who serves food in a restaurant.' },
            { word: 'SINGER', clue: 'A person who performs songs.' }
          ]
        },
        {
          level: 3,
          name: 'Intermediate',
          cefr: 'B1',
          words: [
            { word: 'ARCHITECT', clue: 'A person who designs buildings.' },
            { word: 'JOURNALIST', clue: 'A person who reports news.' },
            { word: 'SCIENTIST', clue: 'A person who studies the natural world.' },
            { word: 'MECHANIC', clue: 'A person who repairs engines.' },
            { word: 'DESIGNER', clue: 'A person who plans how things look.' },
            { word: 'MANAGER', clue: 'A person who leads a team at work.' }
          ]
        }
      ]
    },
    {
      id: 'furniture',
      name: 'Furniture',
      icon: '🛋️',
      description: 'Things that make a room comfortable.',
      levels: [
        {
          level: 1,
          name: 'Starter',
          cefr: 'A1',
          words: [
            { word: 'CHAIR', clue: 'You sit on it.' },
            { word: 'TABLE', clue: 'A flat surface with legs for eating or working.' },
            { word: 'BED', clue: 'You sleep on it.' },
            { word: 'SOFA', clue: 'A long soft seat for two or more people.' },
            { word: 'DESK', clue: 'A table for writing or using a computer.' },
            { word: 'SHELF', clue: 'A flat board for storing books or objects.' }
          ]
        },
        {
          level: 2,
          name: 'Elementary',
          cefr: 'A2',
          words: [
            { word: 'WARDROBE', clue: 'A tall cupboard for clothes.' },
            { word: 'MIRROR', clue: 'You look at yourself in it.' },
            { word: 'DRAWER', clue: 'A sliding box in a piece of furniture.' },
            { word: 'STOOL', clue: 'A small seat without a back.' },
            { word: 'BENCH', clue: 'A long seat for several people.' },
            { word: 'CABINET', clue: 'A cupboard with shelves or drawers.' }
          ]
        },
        {
          level: 3,
          name: 'Intermediate',
          cefr: 'B1',
          words: [
            { word: 'ARMCHAIR', clue: 'A comfortable chair with side supports.' },
            { word: 'BOOKCASE', clue: 'Furniture with shelves for books.' },
            { word: 'DRESSER', clue: 'A chest of drawers, often with a mirror.' },
            { word: 'OTTOMAN', clue: 'A low padded seat or footrest.' },
            { word: 'SIDEBOARD', clue: 'A low cupboard for dishes or serving items.' },
            { word: 'HEADBOARD', clue: 'The panel at the top of a bed.' }
          ]
        }
      ]
    },
    {
      id: 'hobbies',
      name: 'Hobbies',
      icon: '🎨',
      description: 'Free-time activities people enjoy.',
      levels: [
        {
          level: 1,
          name: 'Starter',
          cefr: 'A1',
          words: [
            { word: 'READING', clue: 'Enjoying books and stories.' },
            { word: 'GARDENING', clue: 'Growing plants and flowers.' },
            { word: 'COOKING', clue: 'Preparing meals at home.' },
            { word: 'DANCING', clue: 'Moving your body to music.' },
            { word: 'SINGING', clue: 'Making music with your voice.' },
            { word: 'DRAWING', clue: 'Making pictures with a pencil.' }
          ]
        },
        {
          level: 2,
          name: 'Elementary',
          cefr: 'A2',
          words: [
            { word: 'PAINTING', clue: 'Making pictures with colours.' },
            { word: 'FISHING', clue: 'Catching fish with a rod.' },
            { word: 'CYCLING', clue: 'Riding a bicycle.' },
            { word: 'HIKING', clue: 'Walking in the countryside.' },
            { word: 'CHESS', clue: 'A board game with kings and queens.' },
            { word: 'KNITTING', clue: 'Making clothes with wool and needles.' }
          ]
        },
        {
          level: 3,
          name: 'Intermediate',
          cefr: 'B1',
          words: [
            { word: 'PHOTOGRAPHY', clue: 'Taking pictures with a camera.' },
            { word: 'SWIMMING', clue: 'Moving through water for exercise.' },
            { word: 'CAMPING', clue: 'Sleeping outdoors in a tent.' },
            { word: 'POTTERY', clue: 'Making bowls and pots from clay.' },
            { word: 'GUITAR', clue: 'A musical instrument with strings.' },
            { word: 'JOGGING', clue: 'Running slowly for exercise.' }
          ]
        }
      ]
    },
    {
      id: 'emotions',
      name: 'Emotions',
      icon: '😊',
      description: 'Words for how we feel.',
      levels: [
        {
          level: 1,
          name: 'Starter',
          cefr: 'A1',
          words: [
            { word: 'HAPPY', clue: 'Feeling pleased and cheerful.' },
            { word: 'SAD', clue: 'Feeling unhappy.' },
            { word: 'ANGRY', clue: 'Feeling very annoyed.' },
            { word: 'TIRED', clue: 'Needing rest or sleep.' },
            { word: 'SCARED', clue: 'Feeling afraid.' },
            { word: 'EXCITED', clue: 'Feeling very enthusiastic.' }
          ]
        },
        {
          level: 2,
          name: 'Elementary',
          cefr: 'A2',
          words: [
            { word: 'NERVOUS', clue: 'Feeling worried before something important.' },
            { word: 'PROUD', clue: 'Feeling pleased about an achievement.' },
            { word: 'BORED', clue: 'Feeling uninterested.' },
            { word: 'JEALOUS', clue: 'Feeling unhappy about what someone else has.' },
            { word: 'GRATEFUL', clue: 'Feeling thankful.' },
            { word: 'CURIOUS', clue: 'Wanting to know or learn more.' }
          ]
        },
        {
          level: 3,
          name: 'Intermediate',
          cefr: 'B1',
          words: [
            { word: 'EMBARRASSED', clue: 'Feeling ashamed or self-conscious.' },
            { word: 'FRUSTRATED', clue: 'Feeling annoyed because you cannot do something.' },
            { word: 'RELIEVED', clue: 'Feeling glad that a worry is gone.' },
            { word: 'CONFIDENT', clue: 'Feeling sure about your abilities.' },
            { word: 'ANXIOUS', clue: 'Feeling worried and uneasy.' },
            { word: 'DISAPPOINTED', clue: 'Feeling sad because something was not as good as hoped.' }
          ]
        }
      ]
    },
    {
      id: 'food',
      name: 'Food',
      icon: '🍎',
      description: 'Everyday food and drink.',
      levels: [
        {
          level: 1,
          name: 'Starter',
          cefr: 'A1',
          words: [
            { word: 'BREAD', clue: 'A baked food made from flour.' },
            { word: 'CHEESE', clue: 'A dairy food often put on bread.' },
            { word: 'APPLE', clue: 'A round red or green fruit.' },
            { word: 'MILK', clue: 'A white drink from cows.' },
            { word: 'RICE', clue: 'Small white grains eaten with meals.' },
            { word: 'EGG', clue: 'A food with a shell, often boiled or fried.' }
          ]
        },
        {
          level: 2,
          name: 'Elementary',
          cefr: 'A2',
          words: [
            { word: 'TOMATO', clue: 'A soft red fruit used in salads.' },
            { word: 'POTATO', clue: 'A round vegetable that grows underground.' },
            { word: 'CHICKEN', clue: 'A common bird eaten as meat.' },
            { word: 'BANANA', clue: 'A long yellow fruit.' },
            { word: 'CARROT', clue: 'A long orange vegetable.' },
            { word: 'BUTTER', clue: 'A yellow spread made from cream.' }
          ]
        },
        {
          level: 3,
          name: 'Intermediate',
          cefr: 'B1',
          words: [
            { word: 'SANDWICH', clue: 'Two slices of bread with filling.' },
            { word: 'VEGETABLE', clue: 'A plant food such as a carrot or pea.' },
            { word: 'BREAKFAST', clue: 'The first meal of the day.' },
            { word: 'DESSERT', clue: 'Sweet food eaten after a meal.' },
            { word: 'NOODLES', clue: 'Long thin strips of pasta or dough.' },
            { word: 'YOGURT', clue: 'A thick dairy food made with bacteria.' }
          ]
        }
      ]
    },
    {
      id: 'animals',
      name: 'Animals',
      icon: '🐾',
      description: 'Pets, farm animals, and wildlife.',
      levels: [
        {
          level: 1,
          name: 'Starter',
          cefr: 'A1',
          words: [
            { word: 'CAT', clue: 'A small furry pet that says meow.' },
            { word: 'DOG', clue: 'A loyal pet that barks.' },
            { word: 'BIRD', clue: 'An animal with feathers and wings.' },
            { word: 'FISH', clue: 'An animal that lives in water.' },
            { word: 'COW', clue: 'A farm animal that gives milk.' },
            { word: 'GOAT', clue: 'A farm animal with horns and a beard.' }
          ]
        },
        {
          level: 2,
          name: 'Elementary',
          cefr: 'A2',
          words: [
            { word: 'RABBIT', clue: 'A small animal with long ears.' },
            { word: 'MONKEY', clue: 'A clever animal that climbs trees.' },
            { word: 'TIGER', clue: 'A large wild cat with stripes.' },
            { word: 'ELEPHANT', clue: 'A huge animal with a long trunk.' },
            { word: 'PENGUIN', clue: 'A black-and-white bird that cannot fly.' },
            { word: 'DOLPHIN', clue: 'A smart sea animal that jumps.' }
          ]
        },
        {
          level: 3,
          name: 'Intermediate',
          cefr: 'B1',
          words: [
            { word: 'GIRAFFE', clue: 'A tall animal with a long neck.' },
            { word: 'CROCODILE', clue: 'A large reptile with a long snout.' },
            { word: 'SQUIRREL', clue: 'A small animal with a bushy tail.' },
            { word: 'BUTTERFLY', clue: 'An insect with colourful wings.' },
            { word: 'KANGAROO', clue: 'An Australian animal that hops.' },
            { word: 'HEDGEHOG', clue: 'A small animal covered in spines.' }
          ]
        }
      ]
    },
    {
      id: 'travel',
      name: 'Travel',
      icon: '✈️',
      description: 'Journeys, transport, and holidays.',
      levels: [
        {
          level: 1,
          name: 'Starter',
          cefr: 'A1',
          words: [
            { word: 'PLANE', clue: 'A vehicle that flies.' },
            { word: 'TRAIN', clue: 'A vehicle that runs on rails.' },
            { word: 'BOAT', clue: 'A vehicle that travels on water.' },
            { word: 'HOTEL', clue: 'A place to sleep when travelling.' },
            { word: 'MAP', clue: 'A drawing of roads and places.' },
            { word: 'TICKET', clue: 'A paper or card that lets you travel.' }
          ]
        },
        {
          level: 2,
          name: 'Elementary',
          cefr: 'A2',
          words: [
            { word: 'AIRPORT', clue: 'A place where planes take off and land.' },
            { word: 'LUGGAGE', clue: 'Bags you take when travelling.' },
            { word: 'PASSPORT', clue: 'A document you need to cross borders.' },
            { word: 'JOURNEY', clue: 'A trip from one place to another.' },
            { word: 'HOLIDAY', clue: 'Time away from work for rest or travel.' },
            { word: 'STATION', clue: 'A place where trains stop.' }
          ]
        },
        {
          level: 3,
          name: 'Intermediate',
          cefr: 'B1',
          words: [
            { word: 'DESTINATION', clue: 'The place you are travelling to.' },
            { word: 'BACKPACK', clue: 'A bag carried on your back.' },
            { word: 'SOUVENIR', clue: 'Something you buy to remember a trip.' },
            { word: 'ADVENTURE', clue: 'An exciting and unusual experience.' },
            { word: 'ITINERARY', clue: 'A plan for a journey.' },
            { word: 'CUSTOMS', clue: 'The place where bags are checked at a border.' }
          ]
        }
      ]
    },
    {
      id: 'weather',
      name: 'Weather',
      icon: '🌦️',
      description: 'Seasons, sky, and climate words.',
      levels: [
        {
          level: 1,
          name: 'Starter',
          cefr: 'A1',
          words: [
            { word: 'SUN', clue: 'The bright star that gives us light.' },
            { word: 'RAIN', clue: 'Water falling from clouds.' },
            { word: 'SNOW', clue: 'Soft white flakes falling in winter.' },
            { word: 'WIND', clue: 'Moving air.' },
            { word: 'ICE', clue: 'Frozen water on a cold day.' },
            { word: 'STORM', clue: 'Very bad weather with strong wind.' }
          ]
        },
        {
          level: 2,
          name: 'Elementary',
          cefr: 'A2',
          words: [
            { word: 'THUNDER', clue: 'The loud sound after lightning.' },
            { word: 'LIGHTNING', clue: 'A bright flash in a storm.' },
            { word: 'RAINBOW', clue: 'Coloured arcs in the sky after rain.' },
            { word: 'CLOUD', clue: 'A white or grey shape in the sky.' },
            { word: 'BREEZE', clue: 'A gentle wind.' },
            { word: 'FROST', clue: 'White ice on cold mornings.' }
          ]
        },
        {
          level: 3,
          name: 'Intermediate',
          cefr: 'B1',
          words: [
            { word: 'TEMPERATURE', clue: 'How hot or cold something is.' },
            { word: 'HUMIDITY', clue: 'The amount of water in the air.' },
            { word: 'FORECAST', clue: 'A prediction about future weather.' },
            { word: 'DROUGHT', clue: 'A long period with no rain.' },
            { word: 'BLIZZARD', clue: 'A snowstorm with strong wind.' },
            { word: 'HURRICANE', clue: 'A violent tropical storm.' }
          ]
        }
      ]
    }
  ];

  root.THEME_CROSSWORD_THEMES = THEMES;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = THEMES;
  }
})(typeof window !== 'undefined' ? window : globalThis);
