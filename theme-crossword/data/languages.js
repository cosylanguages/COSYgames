(function (root) {
  'use strict';

  // English uses the authored theme lists. The other languages read from the
  // COSYdictionary vocabulary API at runtime and map each theme to its theme files.
  const LANGUAGES = [
  {
    "code": "en",
    "name": "English",
    "native": "English",
    "flag": "🇬🇧",
    "source": "authored"
  },
  {
    "code": "fr",
    "name": "French",
    "native": "Français",
    "flag": "🇫🇷",
    "source": "cosydictionary",
    "themePaths": {
      "jobs": [
        "work"
      ],
      "furniture": [
        "furniture",
        "housing",
        "rooms",
        "homes"
      ],
      "hobbies": [
        "leisure",
        "games",
        "hobbies"
      ],
      "emotions": [
        "emotions"
      ],
      "food": [
        "food",
        "drink"
      ],
      "animals": [
        "animals"
      ],
      "travel": [
        "travel",
        "transport",
        "navigation"
      ],
      "weather": [
        "weather"
      ],
      "clothes": [
        "clothing"
      ],
      "body-health": [
        "health",
        "body"
      ],
      "school-education": [
        "education",
        "school"
      ],
      "technology": [
        "technology",
        "media"
      ],
      "city": [
        "geography",
        "navigation",
        "city"
      ],
      "nature": [
        "nature",
        "environment",
        "plants"
      ],
      "sports": [
        "sports",
        "leisure"
      ],
      "shopping": [
        "shopping",
        "money"
      ],
      "family": [
        "family"
      ],
      "arts": [
        "arts",
        "culture",
        "music",
        "cinema",
        "literature",
        "media"
      ],
      "science": [
        "science",
        "philosophy"
      ],
      "law": [
        "law",
        "society",
        "politics"
      ],
      "months-weather": [
        "time",
        "calendar",
        "weather",
        "season"
      ]
    },
    "themeI18n": {
      "jobs": [
        "Métiers",
        "Les personnes et le travail qu’elles font."
      ],
      "furniture": [
        "Meubles",
        "Les objets qui rendent une pièce confortable."
      ],
      "hobbies": [
        "Loisirs",
        "Activités du temps libre que les gens aiment."
      ],
      "emotions": [
        "Émotions",
        "Des mots pour dire ce que nous ressentons."
      ],
      "food": [
        "Nourriture",
        "Aliments et boissons du quotidien."
      ],
      "animals": [
        "Animaux",
        "Animaux domestiques, de la ferme et sauvages."
      ],
      "travel": [
        "Voyages",
        "Trajets, transports et vacances."
      ],
      "weather": [
        "Météo",
        "Saisons, ciel et mots du climat."
      ],
      "clothes": [
        "Vêtements",
        "Vêtements du quotidien et mots pour s’habiller."
      ],
      "body-health": [
        "Corps et santé",
        "Parties du corps et mots pour rester en bonne santé."
      ],
      "school-education": [
        "École et études",
        "Apprentissage, salles de classe et mots d’étude."
      ],
      "technology": [
        "Technologie",
        "Ordinateurs, appareils et monde numérique."
      ],
      "city": [
        "Ville",
        "Lieux, bâtiments et déplacements en ville."
      ],
      "nature": [
        "Nature",
        "Paysages, plantes, animaux et environnement."
      ],
      "sports": [
        "Sports",
        "Sports, exercice et activité physique."
      ],
      "shopping": [
        "Achats",
        "Acheter, vendre, prix et argent."
      ],
      "family": [
        "Famille",
        "Famille, amis et relations personnelles."
      ],
      "arts": [
        "Arts",
        "Musique, peinture, théâtre et travail créatif."
      ],
      "science": [
        "Science",
        "Science, expériences et nouvelles découvertes."
      ],
      "law": [
        "Droit et société",
        "Règles, droits, crimes et citoyenneté."
      ],
      "months-weather": [
        "Mois et météo",
        "Mois, saisons et météo du quotidien."
      ]
    }
  },
  {
    "code": "it",
    "name": "Italian",
    "native": "Italiano",
    "flag": "🇮🇹",
    "source": "cosydictionary",
    "themePaths": {
      "jobs": [
        "work"
      ],
      "furniture": [
        "furniture",
        "housing",
        "rooms",
        "homes"
      ],
      "hobbies": [
        "leisure",
        "games",
        "hobbies"
      ],
      "emotions": [
        "emotions"
      ],
      "food": [
        "food",
        "drink"
      ],
      "animals": [
        "animals"
      ],
      "travel": [
        "travel",
        "transport",
        "navigation"
      ],
      "weather": [
        "weather"
      ],
      "clothes": [
        "clothing"
      ],
      "body-health": [
        "health",
        "body"
      ],
      "school-education": [
        "education",
        "school"
      ],
      "technology": [
        "technology",
        "media"
      ],
      "city": [
        "geography",
        "navigation",
        "city"
      ],
      "nature": [
        "nature",
        "environment",
        "plants"
      ],
      "sports": [
        "sports",
        "leisure"
      ],
      "shopping": [
        "shopping",
        "money"
      ],
      "family": [
        "family"
      ],
      "arts": [
        "arts",
        "culture",
        "music",
        "cinema",
        "literature",
        "media"
      ],
      "science": [
        "science",
        "philosophy"
      ],
      "law": [
        "law",
        "society",
        "politics"
      ],
      "months-weather": [
        "time",
        "calendar",
        "weather",
        "season"
      ]
    },
    "themeI18n": {
      "jobs": [
        "Lavori",
        "Le persone e il lavoro che fanno."
      ],
      "furniture": [
        "Mobili",
        "Oggetti che rendono confortevole una stanza."
      ],
      "hobbies": [
        "Hobby",
        "Attività del tempo libero che le persone amano."
      ],
      "emotions": [
        "Emozioni",
        "Parole per dire come ci sentiamo."
      ],
      "food": [
        "Cibo",
        "Cibo e bevande di ogni giorno."
      ],
      "animals": [
        "Animali",
        "Animali domestici, da fattoria e selvatici."
      ],
      "travel": [
        "Viaggi",
        "Viaggi, trasporti e vacanze."
      ],
      "weather": [
        "Meteo",
        "Stagioni, cielo e parole del clima."
      ],
      "clothes": [
        "Vestiti",
        "Vestiti di ogni giorno e parole per vestirsi."
      ],
      "body-health": [
        "Corpo e salute",
        "Parti del corpo e parole per restare in salute."
      ],
      "school-education": [
        "Scuola e istruzione",
        "Apprendimento, classi e parole per studiare."
      ],
      "technology": [
        "Tecnologia",
        "Computer, dispositivi e mondo digitale."
      ],
      "city": [
        "Città",
        "Luoghi, edifici e spostamenti in città."
      ],
      "nature": [
        "Natura",
        "Paesaggi, piante, animali e ambiente."
      ],
      "sports": [
        "Sport",
        "Sport, esercizio e attività fisica."
      ],
      "shopping": [
        "Shopping",
        "Comprare, vendere, prezzi e denaro."
      ],
      "family": [
        "Famiglia",
        "Famiglia, amici e relazioni personali."
      ],
      "arts": [
        "Arti",
        "Musica, pittura, teatro e lavoro creativo."
      ],
      "science": [
        "Scienza",
        "Scienza, esperimenti e nuove scoperte."
      ],
      "law": [
        "Diritto e società",
        "Regole, diritti, crimini e cittadinanza."
      ],
      "months-weather": [
        "Mesi e meteo",
        "Mesi, stagioni e meteo quotidiano."
      ]
    }
  },
  {
    "code": "ru",
    "name": "Russian",
    "native": "Русский",
    "flag": "🇷🇺",
    "source": "cosydictionary",
    "themePaths": {
      "jobs": [
        "work"
      ],
      "furniture": [
        "furniture",
        "housing",
        "rooms",
        "homes"
      ],
      "hobbies": [
        "leisure",
        "games",
        "hobbies"
      ],
      "emotions": [
        "emotions"
      ],
      "food": [
        "food",
        "drink"
      ],
      "animals": [
        "animals"
      ],
      "travel": [
        "travel",
        "transport",
        "navigation"
      ],
      "weather": [
        "weather"
      ],
      "clothes": [
        "clothing"
      ],
      "body-health": [
        "health",
        "body"
      ],
      "school-education": [
        "education",
        "school"
      ],
      "technology": [
        "technology",
        "media"
      ],
      "city": [
        "geography",
        "navigation",
        "city"
      ],
      "nature": [
        "nature",
        "environment",
        "plants"
      ],
      "sports": [
        "sports",
        "leisure"
      ],
      "shopping": [
        "shopping",
        "money"
      ],
      "family": [
        "family"
      ],
      "arts": [
        "arts",
        "culture",
        "music",
        "cinema",
        "literature",
        "media"
      ],
      "science": [
        "science",
        "philosophy"
      ],
      "law": [
        "law",
        "society",
        "politics"
      ],
      "months-weather": [
        "time",
        "calendar",
        "weather",
        "season"
      ]
    },
    "themeI18n": {
      "jobs": [
        "Профессии",
        "Люди и их работа."
      ],
      "furniture": [
        "Мебель",
        "Предметы, которые делают комнату удобной."
      ],
      "hobbies": [
        "Хобби",
        "Занятия в свободное время."
      ],
      "emotions": [
        "Эмоции",
        "Слова о том, что мы чувствуем."
      ],
      "food": [
        "Еда",
        "Повседневная еда и напитки."
      ],
      "animals": [
        "Животные",
        "Домашние, сельские и дикие животные."
      ],
      "travel": [
        "Путешествия",
        "Поездки, транспорт и отпуск."
      ],
      "weather": [
        "Погода",
        "Времена года, небо и слова о климате."
      ],
      "clothes": [
        "Одежда",
        "Повседневная одежда и слова об одевании."
      ],
      "body-health": [
        "Тело и здоровье",
        "Части тела и слова о здоровье."
      ],
      "school-education": [
        "Школа и учёба",
        "Учёба, классы и школьные слова."
      ],
      "technology": [
        "Технологии",
        "Компьютеры, устройства и цифровой мир."
      ],
      "city": [
        "Город",
        "Места, здания и передвижение по городу."
      ],
      "nature": [
        "Природа",
        "Пейзажи, растения, животные и окружающая среда."
      ],
      "sports": [
        "Спорт",
        "Спорт, упражнения и активность."
      ],
      "shopping": [
        "Покупки",
        "Покупки, продажи, цены и деньги."
      ],
      "family": [
        "Семья",
        "Семья, друзья и личные отношения."
      ],
      "arts": [
        "Искусство",
        "Музыка, живопись, театр и творчество."
      ],
      "science": [
        "Наука",
        "Наука, эксперименты и новые открытия."
      ],
      "law": [
        "Право и общество",
        "Правила, права, преступления и гражданство."
      ],
      "months-weather": [
        "Месяцы и погода",
        "Месяцы, времена года и повседневная погода."
      ]
    }
  },
  {
    "code": "el",
    "name": "Greek",
    "native": "Ελληνικά",
    "flag": "🇬🇷",
    "source": "cosydictionary",
    "themePaths": {
      "jobs": [
        "work"
      ],
      "furniture": [
        "furniture",
        "housing",
        "rooms",
        "homes"
      ],
      "hobbies": [
        "leisure",
        "games",
        "hobbies"
      ],
      "emotions": [
        "emotions"
      ],
      "food": [
        "food",
        "drink"
      ],
      "animals": [
        "animals"
      ],
      "travel": [
        "travel",
        "transport",
        "navigation"
      ],
      "weather": [
        "weather"
      ],
      "clothes": [
        "clothing"
      ],
      "body-health": [
        "health",
        "body"
      ],
      "school-education": [
        "education",
        "school"
      ],
      "technology": [
        "technology",
        "media"
      ],
      "city": [
        "geography",
        "navigation",
        "city"
      ],
      "nature": [
        "nature",
        "environment",
        "plants"
      ],
      "sports": [
        "sports",
        "leisure"
      ],
      "shopping": [
        "shopping",
        "money"
      ],
      "family": [
        "family"
      ],
      "arts": [
        "arts",
        "culture",
        "music",
        "cinema",
        "literature",
        "media"
      ],
      "science": [
        "science",
        "philosophy"
      ],
      "law": [
        "law",
        "society",
        "politics"
      ],
      "months-weather": [
        "time",
        "calendar",
        "weather",
        "season"
      ]
    },
    "themeI18n": {
      "jobs": [
        "Επαγγέλματα",
        "Οι άνθρωποι και η δουλειά τους."
      ],
      "furniture": [
        "Έπιπλα",
        "Αντικείμενα που κάνουν ένα δωμάτιο άνετο."
      ],
      "hobbies": [
        "Χόμπι",
        "Δραστηριότητες ελεύθερου χρόνου."
      ],
      "emotions": [
        "Συναισθήματα",
        "Λέξεις για το τι νιώθουμε."
      ],
      "food": [
        "Φαγητό",
        "Καθημερινό φαγητό και ποτό."
      ],
      "animals": [
        "Ζώα",
        "Κατοικίδια, ζώα φάρμας και άγρια ζώα."
      ],
      "travel": [
        "Ταξίδια",
        "Ταξίδια, μεταφορές και διακοπές."
      ],
      "weather": [
        "Καιρός",
        "Εποχές, ουρανός και λέξεις για το κλίμα."
      ],
      "clothes": [
        "Ρούχα",
        "Καθημερινά ρούχα και λέξεις για το ντύσιμο."
      ],
      "body-health": [
        "Σώμα και υγεία",
        "Μέρη του σώματος και λέξεις για την υγεία."
      ],
      "school-education": [
        "Σχολείο και μάθηση",
        "Μάθηση, τάξεις και λέξεις για το σχολείο."
      ],
      "technology": [
        "Τεχνολογία",
        "Υπολογιστές, συσκευές και ψηφιακός κόσμος."
      ],
      "city": [
        "Πόλη",
        "Μέρη, κτίρια και μετακινήσεις στην πόλη."
      ],
      "nature": [
        "Φύση",
        "Τοπία, φυτά, ζώα και περιβάλλον."
      ],
      "sports": [
        "Αθλήματα",
        "Αθλήματα, άσκηση και δραστηριότητα."
      ],
      "shopping": [
        "Αγορές",
        "Αγορές, πωλήσεις, τιμές και χρήματα."
      ],
      "family": [
        "Οικογένεια",
        "Οικογένεια, φίλοι και προσωπικές σχέσεις."
      ],
      "arts": [
        "Τέχνες",
        "Μουσική, ζωγραφική, θέατρο και δημιουργία."
      ],
      "science": [
        "Επιστήμη",
        "Επιστήμη, πειράματα και νέες ανακαλύψεις."
      ],
      "law": [
        "Δίκαιο και κοινωνία",
        "Κανόνες, δικαιώματα, εγκλήματα και ιθαγένεια."
      ],
      "months-weather": [
        "Μήνες και καιρός",
        "Μήνες, εποχές και καθημερινός καιρός."
      ]
    }
  }
];

  root.THEME_CROSSWORD_LANGUAGES = LANGUAGES;
})(typeof window !== 'undefined' ? window : globalThis);
