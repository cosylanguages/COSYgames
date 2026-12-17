(function (root) {
  'use strict';

  // One crossword per theme. Each theme has six CEFR levels, from
  // starter A1 words to proficiency C2 words.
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
            { word: 'NURSE', clue: 'A person who cares for patients.' },
            { word: 'BAKER', clue: 'A person who makes bread and cakes.' },
            { word: 'CLEANER', clue: 'A person who cleans buildings and offices.' },
            { word: 'WRITER', clue: 'A person who writes books, stories, or articles.' },
            { word: 'SELLER', clue: 'A person who sells things in a shop or market.' },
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
            { word: 'SINGER', clue: 'A person who performs songs.' },
            { word: 'DANCER', clue: 'A person who moves their body to music.' },
            { word: 'ACTOR', clue: 'A person who performs in films or plays.' },
            { word: 'PAINTER', clue: 'A person who paints pictures or walls.' },
            { word: 'BUILDER', clue: 'A person who constructs houses and other buildings.' },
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
            { word: 'MANAGER', clue: 'A person who leads a team at work.' },
            { word: 'PLUMBER', clue: 'A person who repairs water pipes and taps.' },
            { word: 'CARPENTER', clue: 'A person who makes and repairs wooden structures.' },
            { word: 'GARDENER', clue: 'A person who tends plants and gardens.' },
            { word: 'SECRETARY', clue: 'A person who handles office correspondence and records.' },
          ]
        },
        {
          level: 4,
          name: 'Upper Intermediate',
          cefr: 'B2',
          words: [
            { word: 'RECRUITER', clue: 'A person who finds and hires new employees.' },
            { word: 'CONSULTANT', clue: 'An expert who gives professional advice to companies.' },
            { word: 'ENTREPRENEUR', clue: 'A person who starts and runs a business.' },
            { word: 'SUPERVISOR', clue: 'A person who oversees a team or a process.' },
            { word: 'TECHNICIAN', clue: 'A person trained to maintain equipment or systems.' },
            { word: 'ACCOUNTANT', clue: 'A person who manages financial records.' },
            { word: 'ANALYST', clue: 'A person who examines data and explains patterns.' },
            { word: 'DEVELOPER', clue: 'A person who builds software or property.' },
            { word: 'INSTRUCTOR', clue: 'A person who teaches a practical skill or course.' },
            { word: 'INSPECTOR', clue: 'A person who checks that rules and standards are met.' },
          ]
        },
        {
          level: 5,
          name: 'Advanced',
          cefr: 'C1',
          words: [
            { word: 'PHARMACIST', clue: 'A person who prepares and dispenses medicines.' },
            { word: 'PARAMEDIC', clue: 'A medical worker who responds to emergencies.' },
            { word: 'ARCHAEOLOGIST', clue: 'A person who studies ancient sites and objects.' },
            { word: 'PSYCHOLOGIST', clue: 'A specialist who studies the mind and behaviour.' },
            { word: 'TRANSLATOR', clue: 'A person who converts text from one language to another.' },
            { word: 'CARTOGRAPHER', clue: 'A person who makes maps.' },
            { word: 'EPIDEMIOLOGIST', clue: 'A specialist who studies how diseases spread.' },
            { word: 'ANTHROPOLOGIST', clue: 'A person who studies human societies and cultures.' },
            { word: 'SOCIOLOGIST', clue: 'A person who studies society and social behaviour.' },
            { word: 'ARCHIVIST', clue: 'A person who preserves and organizes historical records.' },
          ]
        },
        {
          level: 6,
          name: 'Proficiency',
          cefr: 'C2',
          words: [
            { word: 'OMBUDSMAN', clue: 'An official who investigates complaints against an organization.' },
            { word: 'ACTUARY', clue: 'A professional who calculates insurance and financial risk.' },
            { word: 'SOMMELIER', clue: 'A wine expert who advises diners and manages a cellar.' },
            { word: 'CHOREOGRAPHER', clue: 'A person who designs dance movements.' },
            { word: 'LINGUIST', clue: 'A person who studies language scientifically.' },
            { word: 'ETYMOLOGIST', clue: 'A person who studies the origins of words.' },
            { word: 'LEXICOGRAPHER', clue: 'A person who compiles dictionaries.' },
            { word: 'PALEOGRAPHER', clue: 'A specialist who studies ancient handwriting.' },
            { word: 'NUMISMATIST', clue: 'A person who studies or collects coins.' },
            { word: 'PHILOLOGIST', clue: 'A scholar who studies language and historical texts.' },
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
            { word: 'SHELF', clue: 'A flat board for storing books or objects.' },
            { word: 'LAMP', clue: 'A light you can switch on in a room.' },
            { word: 'RUG', clue: 'A small carpet for the floor.' },
            { word: 'CLOCK', clue: 'A device that shows the time.' },
            { word: 'PILLOW', clue: 'A soft cushion for your head in bed.' },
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
            { word: 'CABINET', clue: 'A cupboard with shelves or drawers.' },
            { word: 'CUPBOARD', clue: 'A piece of furniture with doors and shelves.' },
            { word: 'CURTAIN', clue: 'A cloth that covers a window.' },
            { word: 'BLANKET', clue: 'A warm cover for a bed.' },
            { word: 'MATTRESS', clue: 'The soft part of a bed you lie on.' },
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
            { word: 'HEADBOARD', clue: 'The panel at the top of a bed.' },
            { word: 'NIGHTSTAND', clue: 'A small table beside a bed.' },
            { word: 'FOOTSTOOL', clue: 'A low support for resting your feet.' },
            { word: 'COATRACK', clue: 'A stand with hooks for hanging coats.' },
            { word: 'SHELVING', clue: 'A set of shelves or the material for them.' },
          ]
        },
        {
          level: 4,
          name: 'Upper Intermediate',
          cefr: 'B2',
          words: [
            { word: 'RECLINER', clue: 'An armchair that tilts back for relaxation.' },
            { word: 'CREDENZA', clue: 'A low cabinet for storing dishes or media.' },
            { word: 'HUTCH', clue: 'A cupboard with shelves, often placed above a desk.' },
            { word: 'FUTON', clue: 'A low sofa that folds out into a bed.' },
            { word: 'VANITY', clue: 'A dressing table with a mirror.' },
            { word: 'ARMOIRE', clue: 'A tall wardrobe, especially an ornate one.' },
            { word: 'CHAISE', clue: 'A long chair for relaxing, often with a back.' },
            { word: 'SETTEE', clue: 'A small sofa with a back and arms.' },
            { word: 'BANQUETTE', clue: 'A long upholstered bench, often in a restaurant.' },
            { word: 'MANTELPIECE', clue: 'The shelf above a fireplace.' },
          ]
        },
        {
          level: 5,
          name: 'Advanced',
          cefr: 'C1',
          words: [
            { word: 'CHIFFONIER', clue: 'A tall chest of drawers, often with a mirror.' },
            { word: 'COMMODE', clue: 'A low ornamental cabinet with drawers.' },
            { word: 'DIVAN', clue: 'A long low sofa without a back or arms.' },
            { word: 'PEDESTAL', clue: 'A base that supports a table or a sculpture.' },
            { word: 'TALLBOY', clue: 'A tall chest of drawers on short legs.' },
            { word: 'CONSOLE', clue: 'A narrow table placed against a wall.' },
            { word: 'BREAKFRONT', clue: 'A cabinet whose middle section projects forward.' },
            { word: 'CHESTERFIELD', clue: 'A deep buttoned sofa with rolled arms.' },
            { word: 'WINGBACK', clue: 'An armchair with high side panels for warmth.' },
            { word: 'RECAMIER', clue: 'A long sofa with one raised end.' },
          ]
        },
        {
          level: 6,
          name: 'Proficiency',
          cefr: 'C2',
          words: [
            { word: 'SECRETAIRE', clue: 'A writing desk with drawers and a drop-down front.' },
            { word: 'BUREAU', clue: 'A writing desk with drawers.' },
            { word: 'FAUTEUIL', clue: 'An upholstered armchair with open sides.' },
            { word: 'MARQUETRY', clue: 'Decorative inlay work on wooden furniture.' },
            { word: 'CABRIOLE', clue: 'A curved, carved furniture leg.' },
            { word: 'BOMBE', clue: 'A bulging, convex shape used in antique furniture.' },
            { word: 'BIBLIOTHEQUE', clue: 'An ornate bookcase or library cabinet.' },
            { word: 'CONFIDANTE', clue: 'A small sofa with a back and two seats.' },
            { word: 'DUCHESSE', clue: 'An elegant upholstered sofa or daybed.' },
            { word: 'BERGERE', clue: 'A French armchair with an upholstered back and sides.' },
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
            { word: 'DRAWING', clue: 'Making pictures with a pencil.' },
            { word: 'RUNNING', clue: 'Moving quickly on foot for exercise or sport.' },
            { word: 'WRITING', clue: 'Creating stories, letters, or poems.' },
            { word: 'SKATING', clue: 'Moving on ice or wheels with special boots.' },
            { word: 'BAKING', clue: 'Making bread, cakes, or cookies in an oven.' },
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
            { word: 'KNITTING', clue: 'Making clothes with wool and needles.' },
            { word: 'YOGA', clue: 'A practice of stretching and breathing exercises.' },
            { word: 'SKIING', clue: 'Moving over snow on long narrow boards.' },
            { word: 'SURFING', clue: 'Riding waves on a board.' },
            { word: 'BOWLING', clue: 'A game of rolling a ball to knock down pins.' },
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
            { word: 'JOGGING', clue: 'Running slowly for exercise.' },
            { word: 'SCULPTING', clue: 'Making shapes from clay, stone, or metal.' },
            { word: 'KAYAKING', clue: 'Paddling a small narrow boat.' },
            { word: 'SAILING', clue: 'Travelling on water using wind and sails.' },
            { word: 'WOODWORKING', clue: 'Making things from wood.' },
          ]
        },
        {
          level: 4,
          name: 'Upper Intermediate',
          cefr: 'B2',
          words: [
            { word: 'BEEKEEPING', clue: 'The activity of keeping bees for honey.' },
            { word: 'CLIMBING', clue: 'The sport of ascending rocks or walls.' },
            { word: 'SKATEBOARDING', clue: 'Riding a board with wheels for sport.' },
            { word: 'SNORKELLING', clue: 'Swimming with a mask and a breathing tube.' },
            { word: 'CALLIGRAPHY', clue: 'The art of beautiful handwriting.' },
            { word: 'BIRDWATCHING', clue: 'Observing birds in their natural habitat.' },
            { word: 'GEOCACHING', clue: 'A treasure-hunt hobby using GPS coordinates.' },
            { word: 'CROCHETING', clue: 'Making fabric with a hooked needle and yarn.' },
            { word: 'WHITTLING', clue: 'Carving small objects from wood with a knife.' },
            { word: 'FORAGING', clue: 'Searching for wild food such as berries or mushrooms.' },
          ]
        },
        {
          level: 5,
          name: 'Advanced',
          cefr: 'C1',
          words: [
            { word: 'ORIENTEERING', clue: 'A sport of finding your way across country with a map and compass.' },
            { word: 'PARKOUR', clue: 'Moving through urban spaces by jumping and climbing.' },
            { word: 'FALCONRY', clue: 'The sport of training birds of prey.' },
            { word: 'ARCHERY', clue: 'The sport of shooting with a bow and arrow.' },
            { word: 'ROWING', clue: 'The sport of propelling a boat with oars.' },
            { word: 'FENCING', clue: 'The sport of fighting with thin swords.' },
            { word: 'MOUNTAINEERING', clue: 'Climbing high mountains as a sport.' },
            { word: 'CAVING', clue: 'Exploring caves as a hobby.' },
            { word: 'TRIATHLON', clue: 'A race combining swimming, cycling, and running.' },
            { word: 'RACQUETBALL', clue: 'A fast game played in a walled court with rackets.' },
          ]
        },
        {
          level: 6,
          name: 'Proficiency',
          cefr: 'C2',
          words: [
            { word: 'LEPIDOPTERY', clue: 'The study or collection of butterflies and moths.' },
            { word: 'ORNITHOLOGY', clue: 'The scientific study of birds.' },
            { word: 'NUMISMATICS', clue: 'The study or collection of coins.' },
            { word: 'PHILATELY', clue: 'The collection and study of postage stamps.' },
            { word: 'ASTRONOMY', clue: 'The study of stars and planets.' },
            { word: 'MYCOLOGY', clue: 'The study of fungi.' },
            { word: 'CONCHOLOGY', clue: 'The study or collection of shells.' },
            { word: 'ENTOMOLOGY', clue: 'The scientific study of insects.' },
            { word: 'ICHTHYOLOGY', clue: 'The scientific study of fish.' },
            { word: 'VEXILLOLOGY', clue: 'The study of flags.' },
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
            { word: 'EXCITED', clue: 'Feeling very enthusiastic.' },
            { word: 'GLAD', clue: 'Feeling pleased about something.' },
            { word: 'UPSET', clue: 'Feeling unhappy or worried.' },
            { word: 'CALM', clue: 'Feeling peaceful and not worried.' },
            { word: 'SILLY', clue: 'Feeling playful in a funny way.' },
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
            { word: 'CURIOUS', clue: 'Wanting to know or learn more.' },
            { word: 'LONELY', clue: 'Feeling sad because you are alone.' },
            { word: 'SHY', clue: 'Feeling nervous around new people.' },
            { word: 'CONFUSED', clue: 'Not understanding something clearly.' },
            { word: 'SURPRISED', clue: 'Feeling shocked by something unexpected.' },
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
            { word: 'DISAPPOINTED', clue: 'Feeling sad because something was not as good as hoped.' },
            { word: 'GUILTY', clue: 'Feeling bad because you did something wrong.' },
            { word: 'HOMESICK', clue: 'Missing your home when you are away.' },
            { word: 'SATISFIED', clue: 'Pleased because something is good enough.' },
            { word: 'STRESSED', clue: 'Feeling under pressure and unable to relax.' },
          ]
        },
        {
          level: 4,
          name: 'Upper Intermediate',
          cefr: 'B2',
          words: [
            { word: 'OVERWHELMED', clue: 'Feeling unable to cope because there is too much to handle.' },
            { word: 'CONTENT', clue: 'Quietly satisfied with what you have.' },
            { word: 'SUSPICIOUS', clue: 'Feeling that someone may be dishonest.' },
            { word: 'HOPEFUL', clue: 'Feeling that something good may happen.' },
            { word: 'ASHAMED', clue: 'Feeling bad about something you did.' },
            { word: 'IRRITATED', clue: 'Slightly angry about something annoying.' },
            { word: 'INDIFFERENT', clue: 'Not interested or concerned either way.' },
            { word: 'SKEPTICAL', clue: 'Doubting that something is true or useful.' },
            { word: 'OPTIMISTIC', clue: 'Expecting good things to happen.' },
            { word: 'VULNERABLE', clue: 'Feeling exposed and easily hurt.' },
          ]
        },
        {
          level: 5,
          name: 'Advanced',
          cefr: 'C1',
          words: [
            { word: 'APPREHENSIVE', clue: 'Worried that something bad may happen.' },
            { word: 'INDIGNANT', clue: 'Angry because something seems unfair.' },
            { word: 'RESENTFUL', clue: 'Feeling bitter about unfair treatment.' },
            { word: 'ELATED', clue: 'Extremely happy and excited.' },
            { word: 'DESPONDENT', clue: 'Feeling hopeless and discouraged.' },
            { word: 'AMBIVALENT', clue: 'Having mixed feelings about something.' },
            { word: 'CONTEMPTUOUS', clue: 'Showing deep dislike and lack of respect.' },
            { word: 'DISILLUSIONED', clue: 'Disappointed after discovering something is not as good as expected.' },
            { word: 'EXASPERATED', clue: 'Extremely annoyed and frustrated.' },
            { word: 'BELEAGUERED', clue: 'Feeling attacked or overwhelmed by problems.' },
          ]
        },
        {
          level: 6,
          name: 'Proficiency',
          cefr: 'C2',
          words: [
            { word: 'MELANCHOLY', clue: 'A deep, thoughtful sadness.' },
            { word: 'EUPHORIC', clue: 'Feeling intense happiness and excitement.' },
            { word: 'VINDICTIVE', clue: 'Wanting to hurt someone who has wronged you.' },
            { word: 'MAGNANIMOUS', clue: 'Generous and forgiving, especially toward a rival.' },
            { word: 'TREPIDATION', clue: 'A feeling of fear or anxiety about the future.' },
            { word: 'REMORSEFUL', clue: 'Feeling deep regret for a wrong done.' },
            { word: 'EQUANIMITY', clue: 'Calmness and balance of mind, especially under stress.' },
            { word: 'LUGUBRIOUS', clue: 'Looking or sounding very sad and gloomy.' },
            { word: 'SANGUINE', clue: 'Cheerfully optimistic about the future.' },
            { word: 'PUSILLANIMOUS', clue: 'Lacking courage; easily frightened.' },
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
            { word: 'EGG', clue: 'A food with a shell, often boiled or fried.' },
            { word: 'WATER', clue: 'A clear drink that every living thing needs.' },
            { word: 'TEA', clue: 'A hot drink made by pouring water over leaves.' },
            { word: 'CAKE', clue: 'A sweet baked food for celebrations.' },
            { word: 'SOUP', clue: 'A hot liquid food made by cooking vegetables or meat.' },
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
            { word: 'BUTTER', clue: 'A yellow spread made from cream.' },
            { word: 'ONION', clue: 'A round vegetable with layers that can make you cry.' },
            { word: 'ORANGE', clue: 'A sweet citrus fruit with a thick peel.' },
            { word: 'SUGAR', clue: 'A sweet white substance used in drinks and baking.' },
            { word: 'SALAD', clue: 'A cold dish of vegetables, often with dressing.' },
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
            { word: 'YOGURT', clue: 'A thick dairy food made with bacteria.' },
            { word: 'PANCAKE', clue: 'A flat round cake cooked in a pan.' },
            { word: 'SEAFOOD', clue: 'Fish and shellfish eaten as food.' },
            { word: 'RECIPE', clue: 'A set of instructions for cooking a dish.' },
            { word: 'SNACK', clue: 'A small amount of food between meals.' },
          ]
        },
        {
          level: 4,
          name: 'Upper Intermediate',
          cefr: 'B2',
          words: [
            { word: 'INGREDIENT', clue: 'One of the foods used to make a dish.' },
            { word: 'CASSEROLE', clue: 'A slow-cooked dish prepared in a covered pot.' },
            { word: 'MARINADE', clue: 'A seasoned liquid used to flavour food before cooking.' },
            { word: 'SEASONING', clue: 'Salt, herbs, or spices added to food.' },
            { word: 'APPETIZER', clue: 'A small dish served before the main meal.' },
            { word: 'CROISSANT', clue: 'A crescent-shaped pastry often eaten at breakfast.' },
            { word: 'VINEGAR', clue: 'A sour liquid used to flavour or preserve food.' },
            { word: 'OMELETTE', clue: 'A dish of beaten eggs cooked in a pan.' },
            { word: 'PORRIDGE', clue: 'A warm breakfast dish made from oats and milk.' },
            { word: 'STARTER', clue: 'A small dish served before the main course.' },
          ]
        },
        {
          level: 5,
          name: 'Advanced',
          cefr: 'C1',
          words: [
            { word: 'VINAIGRETTE', clue: 'A dressing made with oil and vinegar.' },
            { word: 'CONSOMME', clue: 'A clear, concentrated meat or vegetable soup.' },
            { word: 'RATATOUILLE', clue: 'A French stew of aubergine, tomato, and courgette.' },
            { word: 'MERINGUE', clue: 'A sweet topping made from whipped egg whites and sugar.' },
            { word: 'CARPACCIO', clue: 'Thin slices of raw meat or fish served as a starter.' },
            { word: 'RISOTTO', clue: 'An Italian rice dish cooked with stock.' },
            { word: 'BEARNAISE', clue: 'A rich sauce made with butter, egg yolks, and herbs.' },
            { word: 'HOLLANDAISE', clue: 'A creamy butter sauce served with vegetables or eggs.' },
            { word: 'TAGLIATELLE', clue: 'Wide flat pasta ribbons.' },
            { word: 'FOCACCIA', clue: 'A flat Italian bread topped with oil and herbs.' },
          ]
        },
        {
          level: 6,
          name: 'Proficiency',
          cefr: 'C2',
          words: [
            { word: 'SOUFFLE', clue: 'A light baked dish that rises in the oven.' },
            { word: 'TARTARE', clue: 'Finely chopped raw meat or fish.' },
            { word: 'BOUILLABAISSE', clue: 'A rich French fish stew.' },
            { word: 'CHARCUTERIE', clue: 'Cold cooked meats and the art of preparing them.' },
            { word: 'PROSCIUTTO', clue: 'An Italian dry-cured ham.' },
            { word: 'ACCOMPANIMENT', clue: 'A side dish served with the main course.' },
            { word: 'GASTRONOMY', clue: 'The art and study of good food and eating.' },
            { word: 'TERRINE', clue: 'A pate baked in a dish and served sliced.' },
            { word: 'TAPENADE', clue: 'A thick olive spread from southern France.' },
            { word: 'MASCARPONE', clue: 'A soft Italian cream cheese used in desserts.' },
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
            { word: 'GOAT', clue: 'A farm animal with horns and a beard.' },
            { word: 'HORSE', clue: 'A large animal people ride.' },
            { word: 'SHEEP', clue: 'A farm animal kept for wool and meat.' },
            { word: 'WOLF', clue: 'A wild animal that lives and hunts in groups.' },
            { word: 'PIG', clue: 'A farm animal with a snout and curly tail.' },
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
            { word: 'DOLPHIN', clue: 'A smart sea animal that jumps.' },
            { word: 'LION', clue: 'A large wild cat that lives in groups.' },
            { word: 'BEAR', clue: 'A big strong animal with thick fur.' },
            { word: 'ZEBRA', clue: 'A horse-like animal with black and white stripes.' },
            { word: 'SNAKE', clue: 'A long animal with no legs that slides on the ground.' },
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
            { word: 'HEDGEHOG', clue: 'A small animal covered in spines.' },
            { word: 'OSTRICH', clue: 'A large bird that runs fast but cannot fly.' },
            { word: 'PELICAN', clue: 'A water bird with a large pouch in its beak.' },
            { word: 'TORTOISE', clue: 'A slow land animal with a hard shell.' },
            { word: 'WALRUS', clue: 'A large sea animal with tusks and whiskers.' },
          ]
        },
        {
          level: 4,
          name: 'Upper Intermediate',
          cefr: 'B2',
          words: [
            { word: 'PORCUPINE', clue: 'A rodent covered with sharp spines.' },
            { word: 'ARMADILLO', clue: 'A burrowing animal with a bony shell.' },
            { word: 'FLAMINGO', clue: 'A tall pink bird with long legs and a curved beak.' },
            { word: 'CHAMELEON', clue: 'A lizard that can change colour.' },
            { word: 'SEAHORSE', clue: 'A small fish with a horse-like head.' },
            { word: 'ANTELOPE', clue: 'A fast-running horned animal of the plains.' },
            { word: 'MEERKAT', clue: 'A small African animal that stands upright to watch for danger.' },
            { word: 'WARTHOG', clue: 'A wild pig with tusks and bumps on its face.' },
            { word: 'AARDVARK', clue: 'A nocturnal African animal that eats ants.' },
            { word: 'OTTER', clue: 'A playful river animal that swims and eats fish.' },
          ]
        },
        {
          level: 5,
          name: 'Advanced',
          cefr: 'C1',
          words: [
            { word: 'PLATYPUS', clue: 'An Australian mammal with a duck-like bill.' },
            { word: 'WOLVERINE', clue: 'A stocky, fierce member of the weasel family.' },
            { word: 'PANGOLIN', clue: 'A scaly anteater native to Asia and Africa.' },
            { word: 'MANATEE', clue: 'A large, slow sea mammal also called a sea cow.' },
            { word: 'OCELOT', clue: 'A spotted wild cat of South America.' },
            { word: 'IBEX', clue: 'A wild goat with long, curved horns.' },
            { word: 'BINTURONG', clue: 'A shaggy Asian animal also called a bearcat.' },
            { word: 'KINKAJOU', clue: 'A small rainforest animal with a prehensile tail.' },
            { word: 'GERENUK', clue: 'A long-necked antelope that stands on its hind legs.' },
            { word: 'SERVAL', clue: 'A wild African cat with long legs and spotted fur.' },
          ]
        },
        {
          level: 6,
          name: 'Proficiency',
          cefr: 'C2',
          words: [
            { word: 'AXOLOTL', clue: 'A Mexican salamander that keeps its larval features.' },
            { word: 'NARWHAL', clue: 'An Arctic whale with a long spiral tusk.' },
            { word: 'OKAPI', clue: 'A striped forest relative of the giraffe.' },
            { word: 'QUETZAL', clue: 'A brightly coloured Central American bird.' },
            { word: 'CAPYBARA', clue: 'The world\'s largest rodent.' },
            { word: 'TAPIR', clue: 'A hoofed mammal with a short, flexible snout.' },
            { word: 'THYLACINE', clue: 'An extinct striped marsupial also called the Tasmanian tiger.' },
            { word: 'SAOLA', clue: 'A rare forest antelope with long horns.' },
            { word: 'VAQUITA', clue: 'The smallest porpoise, found in Mexico.' },
            { word: 'AARDWOLF', clue: 'A nocturnal African animal that eats termites.' },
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
            { word: 'TICKET', clue: 'A paper or card that lets you travel.' },
            { word: 'BUS', clue: 'A large road vehicle that carries many passengers.' },
            { word: 'CAR', clue: 'A road vehicle with four wheels for a small group.' },
            { word: 'TAXI', clue: 'A car you pay to ride in.' },
            { word: 'SHIP', clue: 'A large boat for carrying people or goods.' },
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
            { word: 'STATION', clue: 'A place where trains stop.' },
            { word: 'SUITCASE', clue: 'A case for carrying clothes when you travel.' },
            { word: 'CAMERA', clue: 'A device for taking photos on a trip.' },
            { word: 'BEACH', clue: 'A sandy or pebbly area beside the sea.' },
            { word: 'TOURIST', clue: 'A person who visits a place on holiday.' },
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
            { word: 'CUSTOMS', clue: 'The place where bags are checked at a border.' },
            { word: 'LANDMARK', clue: 'A famous building or place that helps you recognize an area.' },
            { word: 'GUIDEBOOK', clue: 'A book with information for travellers.' },
            { word: 'SIGHTSEEING', clue: 'Visiting interesting places as a tourist.' },
            { word: 'POSTCARD', clue: 'A card with a picture that you send from a trip.' },
          ]
        },
        {
          level: 4,
          name: 'Upper Intermediate',
          cefr: 'B2',
          words: [
            { word: 'EXPEDITION', clue: 'A journey organized for exploration or research.' },
            { word: 'RESERVATION', clue: 'An arrangement to keep a seat, room, or table.' },
            { word: 'TERMINAL', clue: 'A building where journeys by air, bus, or train begin or end.' },
            { word: 'TRANSIT', clue: 'The act of passing through a place on the way to another.' },
            { word: 'VOYAGE', clue: 'A long journey by sea or in space.' },
            { word: 'CRUISE', clue: 'A holiday on a ship that visits several places.' },
            { word: 'BOARDING', clue: 'Getting on a plane, train, or ship.' },
            { word: 'TRANSFER', clue: 'Moving from one vehicle or route to another.' },
            { word: 'SHUTTLE', clue: 'A vehicle that makes regular short trips.' },
            { word: 'FERRY', clue: 'A boat that carries people or vehicles across water.' },
          ]
        },
        {
          level: 5,
          name: 'Advanced',
          cefr: 'C1',
          words: [
            { word: 'LAYOVER', clue: 'A waiting period between connecting flights.' },
            { word: 'DEPARTURE', clue: 'The act of leaving a place to begin a journey.' },
            { word: 'IMMIGRATION', clue: 'The process of entering a country for a stay.' },
            { word: 'CARAVAN', clue: 'A vehicle towed behind a car for holidays.' },
            { word: 'PILGRIMAGE', clue: 'A journey to a sacred place.' },
            { word: 'SAFARI', clue: 'A trip to observe wild animals in Africa.' },
            { word: 'EMBARKATION', clue: 'The act of getting on a ship or aircraft.' },
            { word: 'DISEMBARK', clue: 'To leave a ship or aircraft after a journey.' },
            { word: 'STOWAWAY', clue: 'A person who hides on a ship or plane to travel without paying.' },
            { word: 'SEAFARING', clue: 'Travelling or working on the sea.' },
          ]
        },
        {
          level: 6,
          name: 'Proficiency',
          cefr: 'C2',
          words: [
            { word: 'PEREGRINATION', clue: 'A long journey, especially on foot.' },
            { word: 'SOJOURN', clue: 'A temporary stay in a place.' },
            { word: 'WAYFARER', clue: 'A person who travels on foot.' },
            { word: 'ITINERANT', clue: 'Travelling from place to place for work.' },
            { word: 'NOMADIC', clue: 'Moving from place to place rather than living in one area.' },
            { word: 'EXPATRIATE', clue: 'A person who lives outside their native country.' },
            { word: 'WANDERLUST', clue: 'A strong desire to travel and explore.' },
            { word: 'GLOBETROTTER', clue: 'A person who travels widely around the world.' },
            { word: 'ODYSSEY', clue: 'A long eventful journey.' },
            { word: 'EXCURSION', clue: 'A short trip made for pleasure.' },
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
            { word: 'STORM', clue: 'Very bad weather with strong wind.' },
            { word: 'MIST', clue: 'A thin fog.' },
            { word: 'WET', clue: 'Covered or soaked with water.' },
            { word: 'DRY', clue: 'Not wet; having no water.' },
            { word: 'HAIL', clue: 'Small balls of ice that fall like rain.' },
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
            { word: 'FROST', clue: 'White ice on cold mornings.' },
            { word: 'SUNNY', clue: 'Bright with a lot of sunshine.' },
            { word: 'CLOUDY', clue: 'Covered with clouds.' },
            { word: 'WINDY', clue: 'With a lot of moving air.' },
            { word: 'SNOWY', clue: 'Covered with snow or with falling snow.' },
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
            { word: 'HURRICANE', clue: 'A violent tropical storm.' },
            { word: 'THUNDERSTORM', clue: 'A storm with thunder, lightning, and heavy rain.' },
            { word: 'SHOWER', clue: 'A short period of light rain.' },
            { word: 'FLOOD', clue: 'A large amount of water covering dry land.' },
            { word: 'HEAT', clue: 'The quality of being hot; hot weather.' },
          ]
        },
        {
          level: 4,
          name: 'Upper Intermediate',
          cefr: 'B2',
          words: [
            { word: 'HUMID', clue: 'Containing a lot of water vapour.' },
            { word: 'FREEZING', clue: 'Extremely cold, at or below zero degrees.' },
            { word: 'DRIZZLE', clue: 'Light rain falling in fine drops.' },
            { word: 'DOWNPOUR', clue: 'A heavy fall of rain.' },
            { word: 'HEATWAVE', clue: 'A period of unusually hot weather.' },
            { word: 'SNOWFALL', clue: 'An amount of snow that falls in one period.' },
            { word: 'GALE', clue: 'A very strong wind.' },
            { word: 'MIST', clue: 'A thin fog.' },
            { word: 'HAIL', clue: 'Small balls of ice that fall like rain.' },
            { word: 'OVERCAST', clue: 'Covered with a continuous layer of cloud.' },
          ]
        },
        {
          level: 5,
          name: 'Advanced',
          cefr: 'C1',
          words: [
            { word: 'MONSOON', clue: 'A seasonal wind bringing heavy rain.' },
            { word: 'CYCLONE', clue: 'A violent storm with strong rotating winds.' },
            { word: 'TEMPEST', clue: 'A violent windy storm.' },
            { word: 'SLEET', clue: 'Rain mixed with snow or partly melted snow.' },
            { word: 'HAILSTORM', clue: 'A storm in which frozen rain falls.' },
            { word: 'AVALANCHE', clue: 'A mass of snow sliding down a mountain.' },
            { word: 'DOWNBURST', clue: 'A strong downward rush of air from a thunderstorm.' },
            { word: 'MICROBURST', clue: 'A small but powerful downdraft near the ground.' },
            { word: 'WHITEOUT', clue: 'A condition in which snow and cloud make it hard to see.' },
            { word: 'SQUALL', clue: 'A sudden violent gust of wind, often with rain.' },
          ]
        },
        {
          level: 6,
          name: 'Proficiency',
          cefr: 'C2',
          words: [
            { word: 'PRECIPITATION', clue: 'Water falling from clouds as rain, snow, or hail.' },
            { word: 'BAROMETER', clue: 'An instrument that measures air pressure.' },
            { word: 'ISOBAR', clue: 'A line on a weather map joining places with equal pressure.' },
            { word: 'ANTICYCLONE', clue: 'A weather system with high pressure and settled conditions.' },
            { word: 'TURBULENCE', clue: 'Irregular, violent movement of air.' },
            { word: 'CONVECTION', clue: 'The transfer of heat through the movement of air or liquid.' },
            { word: 'HYGROMETER', clue: 'An instrument that measures humidity.' },
            { word: 'ANEMOMETER', clue: 'An instrument that measures wind speed.' },
            { word: 'THERMOMETER', clue: 'An instrument that measures temperature.' },
            { word: 'PSYCHROMETER', clue: 'An instrument that measures humidity using wet and dry bulbs.' },
          ]
        }
      ]
    },
    {
      id: 'clothes',
      name: 'Clothes',
      icon: '👕',
      description: 'Everyday clothes and the words for getting dressed.',
      levels: [
        {
          level: 1,
          name: 'Starter',
          cefr: 'A1',
          words: [
            { word: 'SHIRT', clue: 'A garment for the upper body with sleeves.' },
            { word: 'SHOES', clue: 'Coverings worn on the feet.' },
            { word: 'DRESS', clue: 'A one-piece garment worn by a woman or girl.' },
            { word: 'HAT', clue: 'A covering worn on the head.' },
            { word: 'SOCKS', clue: 'Soft coverings worn on the feet inside shoes.' },
            { word: 'COAT', clue: 'A warm outer garment with sleeves.' },
            { word: 'PANTS', clue: 'A piece of clothing for the legs, worn from the waist down.' },
            { word: 'JEANS', clue: 'Strong cotton trousers, usually blue.' },
            { word: 'SHORTS', clue: 'Short trousers worn in warm weather.' },
            { word: 'CAP', clue: 'A soft hat with a peak at the front.' },
          ]
        },
        {
          level: 2,
          name: 'Elementary',
          cefr: 'A2',
          words: [
            { word: 'JACKET', clue: 'A short coat worn over other clothes.' },
            { word: 'TROUSERS', clue: 'A garment covering both legs separately.' },
            { word: 'SKIRT', clue: 'A garment hanging from the waist.' },
            { word: 'SWEATER', clue: 'A warm knitted top.' },
            { word: 'BOOTS', clue: 'Sturdy shoes that cover the ankle.' },
            { word: 'SCARF', clue: 'A long piece of cloth worn around the neck.' },
            { word: 'GLOVES', clue: 'Coverings for your hands, often made of wool or leather.' },
            { word: 'BELT', clue: 'A strip worn around the waist to hold clothes up.' },
            { word: 'TSHIRT', clue: 'A simple cotton shirt with short sleeves.' },
            { word: 'SUIT', clue: 'A matching jacket and trousers for formal wear.' },
          ]
        },
        {
          level: 3,
          name: 'Intermediate',
          cefr: 'B1',
          words: [
            { word: 'BLOUSE', clue: 'A loose top worn by women.' },
            { word: 'CARDIGAN', clue: 'A knitted sweater that fastens down the front.' },
            { word: 'WAISTCOAT', clue: 'A sleeveless garment worn over a shirt.' },
            { word: 'RAINCOAT', clue: 'A waterproof coat.' },
            { word: 'SWIMSUIT', clue: 'A garment worn for swimming.' },
            { word: 'NECKTIE', clue: 'A strip of cloth worn around the neck with a shirt.' },
            { word: 'PULLOVER', clue: 'A sweater that you put on over your head.' },
            { word: 'TRACKSUIT', clue: 'A loose top and trousers for sport.' },
            { word: 'UNDERWEAR', clue: 'Clothes worn next to the skin under other clothes.' },
            { word: 'PYJAMAS', clue: 'Loose clothes worn in bed.' },
          ]
        },
        {
          level: 4,
          name: 'Upper Intermediate',
          cefr: 'B2',
          words: [
            { word: 'LEGGINGS', clue: 'Tight-fitting stretchy trousers.' },
            { word: 'TRENCHCOAT', clue: 'A long waterproof coat with a belt.' },
            { word: 'SANDALS', clue: 'Open shoes with straps.' },
            { word: 'OVERALLS', clue: 'Loose trousers with a bib and straps.' },
            { word: 'BLAZER', clue: 'A smart jacket, often worn as part of a uniform.' },
            { word: 'CUFFLINKS', clue: 'Fasteners for the cuffs of a dress shirt.' },
            { word: 'PONCHO', clue: 'A simple garment with a hole for the head, worn over other clothes.' },
            { word: 'KIMONO', clue: 'A traditional Japanese robe tied with a sash.' },
            { word: 'SARONG', clue: 'A long cloth wrapped around the body like a skirt.' },
            { word: 'TUNIC', clue: 'A loose garment that reaches to the hips or knees.' },
          ]
        },
        {
          level: 5,
          name: 'Advanced',
          cefr: 'C1',
          words: [
            { word: 'ACCESSORIES', clue: 'Items such as belts and jewellery that complete an outfit.' },
            { word: 'EMBROIDERY', clue: 'Decorative stitching on fabric.' },
            { word: 'TAILORING', clue: 'The craft of making clothes to fit a person.' },
            { word: 'HEMLINE', clue: 'The bottom edge of a garment.' },
            { word: 'BROCADE', clue: 'A rich fabric with a raised woven pattern.' },
            { word: 'VELVET', clue: 'A soft fabric with a thick, short pile.' },
            { word: 'APPLIQUE', clue: 'A decoration made by sewing a piece of fabric onto another.' },
            { word: 'PLEATING', clue: 'Folding fabric to create neat permanent folds.' },
            { word: 'INTERFACING', clue: 'A stiffening layer hidden inside a garment.' },
            { word: 'SELVEDGE', clue: 'The finished edge of a piece of woven fabric.' },
          ]
        },
        {
          level: 6,
          name: 'Proficiency',
          cefr: 'C2',
          words: [
            { word: 'SILHOUETTE', clue: 'The overall outline or shape of a garment.' },
            { word: 'COUTURE', clue: 'High-fashion clothing made to order.' },
            { word: 'BESPOKE', clue: 'Made specially to fit one customer.' },
            { word: 'LAPEL', clue: 'The folded flap on the front of a jacket.' },
            { word: 'GABARDINE', clue: 'A durable twill fabric often used for coats.' },
            { word: 'CHIFFON', clue: 'A light, sheer fabric.' },
            { word: 'PRETAPORTER', clue: 'Ready-to-wear fashion sold in standard sizes.' },
            { word: 'COUTURIER', clue: 'A fashion designer who makes custom clothes.' },
            { word: 'MANNEQUIN', clue: 'A model used to display clothes.' },
            { word: 'ATELIER', clue: 'A designer workshop or studio.' },
          ]
        }
      ]
    },
    {
      id: 'body-health',
      name: 'Body & Health',
      icon: '🩺',
      description: 'Parts of the body and staying healthy.',
      levels: [
        {
          level: 1,
          name: 'Starter',
          cefr: 'A1',
          words: [
            { word: 'HEAD', clue: 'The top part of the body.' },
            { word: 'HAND', clue: 'The part at the end of the arm with fingers.' },
            { word: 'FOOT', clue: 'The part at the end of the leg used for standing.' },
            { word: 'EYE', clue: 'The organ used for seeing.' },
            { word: 'EAR', clue: 'The organ used for hearing.' },
            { word: 'NOSE', clue: 'The part of the face used for smelling.' },
            { word: 'MOUTH', clue: 'The part of the face used for eating and speaking.' },
            { word: 'ARM', clue: 'The long body part between your shoulder and hand.' },
            { word: 'LEG', clue: 'The body part you stand and walk on.' },
            { word: 'HAIR', clue: 'The thin strands that grow on your head.' },
          ]
        },
        {
          level: 2,
          name: 'Elementary',
          cefr: 'A2',
          words: [
            { word: 'SHOULDER', clue: 'The joint where the arm meets the body.' },
            { word: 'STOMACH', clue: 'The organ where food is digested.' },
            { word: 'FINGER', clue: 'One of the five parts at the end of the hand.' },
            { word: 'KNEE', clue: 'The joint in the middle of the leg.' },
            { word: 'TOOTH', clue: 'One of the hard white parts in the mouth.' },
            { word: 'BACK', clue: 'The rear part of the body from shoulders to hips.' },
            { word: 'ELBOW', clue: 'The joint in the middle of your arm.' },
            { word: 'NECK', clue: 'The part that connects your head to your body.' },
            { word: 'HEART', clue: 'The organ that pumps blood around the body.' },
            { word: 'BRAIN', clue: 'The organ inside your head that controls thought.' },
          ]
        },
        {
          level: 3,
          name: 'Intermediate',
          cefr: 'B1',
          words: [
            { word: 'HEADACHE', clue: 'A pain in the head.' },
            { word: 'MEDICINE', clue: 'A substance used to treat illness.' },
            { word: 'EXERCISE', clue: 'Physical activity that keeps you healthy.' },
            { word: 'SYMPTOM', clue: 'A sign of an illness.' },
            { word: 'PATIENT', clue: 'A person receiving medical care.' },
            { word: 'RECOVERY', clue: 'The process of getting better after illness.' },
            { word: 'HOSPITAL', clue: 'A place where sick or injured people receive care.' },
            { word: 'INJURY', clue: 'Damage to the body caused by an accident.' },
            { word: 'TREATMENT', clue: 'Medical care given to cure an illness or injury.' },
            { word: 'HEALTHY', clue: 'Free from illness and physically well.' },
          ]
        },
        {
          level: 4,
          name: 'Upper Intermediate',
          cefr: 'B2',
          words: [
            { word: 'IMMUNITY', clue: 'The body\'s ability to resist a disease.' },
            { word: 'NUTRITION', clue: 'The process of getting the food needed for health.' },
            { word: 'ALLERGY', clue: 'A reaction to a substance that is usually harmless.' },
            { word: 'VACCINE', clue: 'A substance that helps the body resist a disease.' },
            { word: 'THERAPY', clue: 'Treatment intended to relieve or heal a condition.' },
            { word: 'SURGERY', clue: 'Medical treatment involving an operation.' },
            { word: 'PREVENTION', clue: 'The act of stopping illness before it starts.' },
            { word: 'HYGIENE', clue: 'Practices that keep you clean and healthy.' },
            { word: 'FATIGUE', clue: 'Extreme tiredness.' },
            { word: 'DEHYDRATION', clue: 'A dangerous lack of water in the body.' },
          ]
        },
        {
          level: 5,
          name: 'Advanced',
          cefr: 'C1',
          words: [
            { word: 'DIAGNOSIS', clue: 'The identification of an illness.' },
            { word: 'CHRONIC', clue: 'Lasting for a long time, as an illness.' },
            { word: 'INFLAMMATION', clue: 'Redness and swelling in part of the body.' },
            { word: 'ANTIBIOTIC', clue: 'A medicine that treats bacterial infections.' },
            { word: 'CARDIOVASCULAR', clue: 'Relating to the heart and blood vessels.' },
            { word: 'METABOLISM', clue: 'The chemical processes that keep the body alive.' },
            { word: 'SYNDROME', clue: 'A group of symptoms that occur together.' },
            { word: 'AUTOIMMUNE', clue: 'Describing a condition in which the body attacks its own tissues.' },
            { word: 'PALLIATIVE', clue: 'Relieving symptoms without curing the underlying disease.' },
            { word: 'PATHOLOGY', clue: 'The study of disease and its effects on the body.' },
          ]
        },
        {
          level: 6,
          name: 'Proficiency',
          cefr: 'C2',
          words: [
            { word: 'PROGNOSIS', clue: 'A forecast of how an illness will develop.' },
            { word: 'PLACEBO', clue: 'A treatment with no active ingredient, given for its psychological effect.' },
            { word: 'IMMUNOTHERAPY', clue: 'Treatment that helps the immune system fight disease.' },
            { word: 'ANESTHESIA', clue: 'Loss of sensation, especially during surgery.' },
            { word: 'PATHOGEN', clue: 'A microorganism that causes disease.' },
            { word: 'EPIDEMIC', clue: 'A rapid spread of a disease in a community.' },
            { word: 'COMORBIDITY', clue: 'An additional disease that occurs with a primary one.' },
            { word: 'ETIOLOGY', clue: 'The study of the causes of a disease.' },
            { word: 'PROPHYLAXIS', clue: 'Treatment given to prevent disease.' },
            { word: 'IDIOPATHIC', clue: 'Describing a disease with no known cause.' },
          ]
        }
      ]
    },
    {
      id: 'school-education',
      name: 'School & Education',
      icon: '🎓',
      description: 'Learning, classrooms, and study words.',
      levels: [
        {
          level: 1,
          name: 'Starter',
          cefr: 'A1',
          words: [
            { word: 'BOOK', clue: 'A set of printed pages bound together.' },
            { word: 'PEN', clue: 'A tool used for writing with ink.' },
            { word: 'DESK', clue: 'A table used for writing or studying.' },
            { word: 'CLASS', clue: 'A group of students taught together.' },
            { word: 'PUPIL', clue: 'A student in a school.' },
            { word: 'SCHOOL', clue: 'A place where children go to learn.' },
            { word: 'BAG', clue: 'A container for carrying books and school supplies.' },
            { word: 'RULER', clue: 'A straight tool for measuring and drawing lines.' },
            { word: 'CHALK', clue: 'A soft white stick for writing on a blackboard.' },
            { word: 'BOARD', clue: 'A flat surface for writing or displaying information in class.' },
          ]
        },
        {
          level: 2,
          name: 'Elementary',
          cefr: 'A2',
          words: [
            { word: 'HOMEWORK', clue: 'Schoolwork done at home.' },
            { word: 'LESSON', clue: 'A period of teaching.' },
            { word: 'EXAM', clue: 'A test of knowledge.' },
            { word: 'LIBRARY', clue: 'A place where books are kept for reading or borrowing.' },
            { word: 'SUBJECT', clue: 'An area of study, such as history or science.' },
            { word: 'NOTEBOOK', clue: 'A book with blank pages for writing notes.' },
            { word: 'STUDENT', clue: 'A person who studies at a school or college.' },
            { word: 'PROJECT', clue: 'A piece of work that involves research and presentation.' },
            { word: 'GRADE', clue: 'A mark that shows how well you did in a test.' },
            { word: 'TEST', clue: 'A set of questions used to check what you know.' },
          ]
        },
        {
          level: 3,
          name: 'Intermediate',
          cefr: 'B1',
          words: [
            { word: 'GRADUATE', clue: 'A person who has completed a course of study.' },
            { word: 'DEGREE', clue: 'An academic qualification awarded by a university.' },
            { word: 'RESEARCH', clue: 'Careful study to discover new facts.' },
            { word: 'ESSAY', clue: 'A short piece of writing on a subject.' },
            { word: 'TUTOR', clue: 'A person who teaches an individual or a small group.' },
            { word: 'SEMESTER', clue: 'One of the two main periods of a school or university year.' },
            { word: 'CAMPUS', clue: 'The grounds and buildings of a university.' },
            { word: 'SCHOLAR', clue: 'A person who studies a subject deeply.' },
            { word: 'THESIS', clue: 'A long piece of writing based on research.' },
            { word: 'COURSE', clue: 'A series of lessons on a subject.' },
          ]
        },
        {
          level: 4,
          name: 'Upper Intermediate',
          cefr: 'B2',
          words: [
            { word: 'CURRICULUM', clue: 'The subjects taught in a course or school.' },
            { word: 'SCHOLARSHIP', clue: 'A grant of money to support a student\'s education.' },
            { word: 'ASSESSMENT', clue: 'The process of testing or judging progress.' },
            { word: 'LECTURE', clue: 'A formal talk given to a group of students.' },
            { word: 'DIPLOMA', clue: 'A certificate awarded for completing a course.' },
            { word: 'ENROLLMENT', clue: 'The act of registering for a course or school.' },
            { word: 'ACADEMIC', clue: 'Relating to education, schools, or universities.' },
            { word: 'FACULTY', clue: 'The teaching staff of a university or college.' },
            { word: 'TUITION', clue: 'Money paid for teaching, especially at a university.' },
            { word: 'PLAGIARISM', clue: 'Using someone else\'s work or ideas as your own.' },
          ]
        },
        {
          level: 5,
          name: 'Advanced',
          cefr: 'C1',
          words: [
            { word: 'PEDAGOGY', clue: 'The method and practice of teaching.' },
            { word: 'ACCREDITATION', clue: 'Official approval of a course or institution.' },
            { word: 'DISSERTATION', clue: 'A long piece of academic writing based on research.' },
            { word: 'UNDERGRADUATE', clue: 'A student studying for a first degree.' },
            { word: 'POSTGRADUATE', clue: 'A student studying after a first degree.' },
            { word: 'SYLLABUS', clue: 'An outline of the subjects in a course.' },
            { word: 'ANDRAGOGY', clue: 'The method and practice of teaching adults.' },
            { word: 'HEUTAGOGY', clue: 'Self-determined learning in which students direct their study.' },
            { word: 'DIDACTIC', clue: 'Intended to teach, often in a moralizing way.' },
            { word: 'METACOGNITION', clue: 'Awareness and understanding of your own thinking.' },
          ]
        },
        {
          level: 6,
          name: 'Proficiency',
          cefr: 'C2',
          words: [
            { word: 'EPISTEMOLOGY', clue: 'The study of knowledge and how we know things.' },
            { word: 'PEDAGOGICAL', clue: 'Relating to the methods of teaching.' },
            { word: 'MATRICULATION', clue: 'The formal process of enrolling at a university.' },
            { word: 'VALEDICTORIAN', clue: 'The student who gives the farewell speech at graduation.' },
            { word: 'CURRICULAR', clue: 'Relating to the subjects taught in a course.' },
            { word: 'PRAXIS', clue: 'The practical application of a theory.' },
            { word: 'AXIOLOGY', clue: 'The study of values and value judgments.' },
            { word: 'HERMENEUTICS', clue: 'The theory and practice of interpretation.' },
            { word: 'PHENOMENOLOGY', clue: 'The study of conscious experience.' },
            { word: 'DIALECTIC', clue: 'A method of examining ideas through opposing arguments.' },
          ]
        }
      ]
    },
    {
      id: 'technology',
      name: 'Technology',
      icon: '💻',
      description: 'Computers, devices, and the digital world.',
      levels: [
        {
          level: 1,
          name: 'Starter',
          cefr: 'A1',
          words: [
            { word: 'PHONE', clue: 'A device used to make calls and send messages.' },
            { word: 'COMPUTER', clue: 'An electronic machine that processes data.' },
            { word: 'SCREEN', clue: 'The flat surface that shows images or text.' },
            { word: 'MOUSE', clue: 'A device used to move a pointer on a screen.' },
            { word: 'EMAIL', clue: 'A message sent electronically.' },
            { word: 'CAMERA', clue: 'A device used to take photographs.' },
            { word: 'TABLET', clue: 'A flat portable device with a touch screen.' },
            { word: 'WIFI', clue: 'A wireless way to connect devices to the internet.' },
            { word: 'CHARGER', clue: 'A device used to put power back into a battery.' },
            { word: 'HEADSET', clue: 'Headphones with a microphone attached.' },
          ]
        },
        {
          level: 2,
          name: 'Elementary',
          cefr: 'A2',
          words: [
            { word: 'KEYBOARD', clue: 'A set of keys used for typing.' },
            { word: 'LAPTOP', clue: 'A portable computer.' },
            { word: 'PASSWORD', clue: 'A secret word used to access an account.' },
            { word: 'WEBSITE', clue: 'A set of pages on the internet.' },
            { word: 'PRINTER', clue: 'A machine that produces paper copies.' },
            { word: 'BATTERY', clue: 'A device that stores and supplies power.' },
            { word: 'MONITOR', clue: 'A screen used with a desktop computer.' },
            { word: 'SPEAKER', clue: 'A device that plays sound.' },
            { word: 'ROUTER', clue: 'A device that connects a network to the internet.' },
            { word: 'USB', clue: 'A common connector for attaching devices to a computer.' },
          ]
        },
        {
          level: 3,
          name: 'Intermediate',
          cefr: 'B1',
          words: [
            { word: 'SOFTWARE', clue: 'Programs used by a computer.' },
            { word: 'DOWNLOAD', clue: 'To copy data from the internet to a device.' },
            { word: 'NETWORK', clue: 'A group of connected computers.' },
            { word: 'SECURITY', clue: 'Protection against unauthorized access.' },
            { word: 'DATABASE', clue: 'An organized collection of data.' },
            { word: 'UPDATE', clue: 'A new version of software or data.' },
            { word: 'UPLOAD', clue: 'To send a file from your computer to the internet.' },
            { word: 'BROWSER', clue: 'A program used to view websites.' },
            { word: 'FIREWALL', clue: 'A system that blocks unwanted network traffic.' },
            { word: 'BACKUP', clue: 'A copy of data kept in case the original is lost.' },
          ]
        },
        {
          level: 4,
          name: 'Upper Intermediate',
          cefr: 'B2',
          words: [
            { word: 'ALGORITHM', clue: 'A set of rules a computer follows to solve a problem.' },
            { word: 'ENCRYPTION', clue: 'The process of converting data into a secret code.' },
            { word: 'INTERFACE', clue: 'The point where a user interacts with a system.' },
            { word: 'PROCESSOR', clue: 'The part of a computer that carries out instructions.' },
            { word: 'BANDWIDTH', clue: 'The amount of data that can be transmitted at one time.' },
            { word: 'CLOUD', clue: 'Remote servers used to store and process data.' },
            { word: 'MALWARE', clue: 'Software designed to damage or gain access to a system.' },
            { word: 'PHISHING', clue: 'A trick that persuades people to reveal private information.' },
            { word: 'SERVER', clue: 'A computer that provides services to other computers.' },
            { word: 'CACHE', clue: 'A store of data kept for faster access.' },
          ]
        },
        {
          level: 5,
          name: 'Advanced',
          cefr: 'C1',
          words: [
            { word: 'AUTOMATION', clue: 'The use of machines to do work without human control.' },
            { word: 'PROTOCOL', clue: 'A set of rules for exchanging data.' },
            { word: 'VIRTUALIZATION', clue: 'Creating a software-based version of a computing resource.' },
            { word: 'AUTHENTICATION', clue: 'The process of verifying a user\'s identity.' },
            { word: 'SCALABILITY', clue: 'The ability of a system to grow to handle more work.' },
            { word: 'LATENCY', clue: 'The delay before data begins to transfer.' },
            { word: 'ORCHESTRATION', clue: 'Automated coordination of many software services.' },
            { word: 'DEPLOYMENT', clue: 'The process of releasing software to users.' },
            { word: 'MICROSERVICE', clue: 'A small independent service in a larger application.' },
            { word: 'TELEMETRY', clue: 'Automatic collection of data about a system performance.' },
          ]
        },
        {
          level: 6,
          name: 'Proficiency',
          cefr: 'C2',
          words: [
            { word: 'CRYPTOGRAPHY', clue: 'The practice of secure communication using codes.' },
            { word: 'QUANTUM', clue: 'Relating to the smallest units of energy or matter.' },
            { word: 'HEURISTIC', clue: 'A practical method that finds a good enough solution.' },
            { word: 'COMPILER', clue: 'A program that translates source code into machine code.' },
            { word: 'KERNEL', clue: 'The core part of an operating system.' },
            { word: 'BYTECODE', clue: 'Intermediate code executed by a virtual machine.' },
            { word: 'HYPERVISOR', clue: 'Software that creates and runs virtual machines.' },
            { word: 'BLOCKCHAIN', clue: 'A shared ledger of records linked by cryptography.' },
            { word: 'DETERMINISTIC', clue: 'Always producing the same result from the same input.' },
            { word: 'IDEMPOTENT', clue: 'Producing the same effect even when repeated.' },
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
