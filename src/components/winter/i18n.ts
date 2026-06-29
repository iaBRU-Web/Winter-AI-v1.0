export type Lang = "en" | "fr" | "rw";

export interface TBundle {
  newChat: string;
  history: string;
  knowledgeCore: string;
  trainWinter: string;
  online: string;
  waking: string;
  offline: string;
  placeholder: string;
  thinking: string;
  emptyHeadline: string;
  emptySub: string;
  greeting: string;
  examples: string[];
  pipeline: string;
  send: string;
  brainTab: string;
  knowledgeTab: string;
  saveChanges: string;
  upload: string;
  close: string;
  saved: string;
  uploadOk: string;
  error: string;
  selectMessage: string;
  dragDrop: string;
  preview: string;
}

export const T: Record<Lang, TBundle> = {
  en: {
    newChat: "New Chat",
    history: "Chats",
    knowledgeCore: "Knowledge Core",
    trainWinter: "Train Winter",
    online: "Online",
    waking: "Waking Winter up ❄️ — this can take up to a minute on the free tier.",
    offline: "Offline",
    placeholder: "Ask Winter anything...",
    thinking: "Thinking ❄️",
    emptyHeadline: "Winter learns EN → FR → RW ❄️",
    emptySub: "A multilingual reasoning assistant orchestrating seven paradigms.",
    greeting: "Welcome",
    examples: [
      "Explain how the 7 paradigm pipeline works.",
      "Expliquez le concept d'orchestration en IA.",
      "Sobanura uburyo ubwenge bw'ubukorano bukora.",
    ],
    pipeline: "7 Paradigm Pipeline",
    send: "Send",
    brainTab: "Brain",
    knowledgeTab: "Knowledge Files",
    saveChanges: "Save Changes",
    upload: "Upload file",
    close: "Close",
    saved: "Brain updated ❄️",
    uploadOk: "File uploaded ❄️",
    error: "Something went wrong",
    selectMessage: "Select an assistant message to inspect its reasoning pipeline.",
    dragDrop: "Drop a .txt or .md file here, or click to browse",
    preview: "Preview",
  },
  fr: {
    newChat: "Nouveau chat",
    history: "Discussions",
    knowledgeCore: "Noyau de connaissances",
    trainWinter: "Entraîner Winter",
    online: "En ligne",
    waking: "Réveil de Winter ❄️ — cela peut prendre jusqu'à une minute.",
    offline: "Hors ligne",
    placeholder: "Demandez à Winter...",
    thinking: "Réflexion ❄️",
    emptyHeadline: "Winter apprend EN → FR → RW ❄️",
    emptySub: "Un assistant multilingue orchestrant sept paradigmes.",
    greeting: "Bienvenue",
    examples: [
      "Expliquez comment fonctionne le pipeline à 7 paradigmes.",
      "Quelle est la différence entre Prolog et Mercury ?",
      "Donnez-moi un exemple en Kinyarwanda.",
    ],
    pipeline: "Pipeline à 7 paradigmes",
    send: "Envoyer",
    brainTab: "Cerveau",
    knowledgeTab: "Fichiers",
    saveChanges: "Enregistrer",
    upload: "Téléverser",
    close: "Fermer",
    saved: "Cerveau mis à jour ❄️",
    uploadOk: "Fichier téléversé ❄️",
    error: "Une erreur est survenue",
    selectMessage: "Sélectionnez un message pour voir le pipeline.",
    dragDrop: "Déposez un fichier .txt ou .md, ou cliquez pour parcourir",
    preview: "Aperçu",
  },
  rw: {
    newChat: "Ikiganiro gishya",
    history: "Ibiganiro",
    knowledgeCore: "Ubumenyi shingiro",
    trainWinter: "Tegura Winter",
    online: "Irakora",
    waking: "Winter arabyutswa ❄️ — bishobora gufata umunota.",
    offline: "Ntirakora",
    placeholder: "Baza Winter...",
    thinking: "Aratekereza ❄️",
    emptyHeadline: "Winter ariga EN → FR → RW ❄️",
    emptySub: "Umufasha urimo ururimi rwinshi ukoresha paradigm zirindwi.",
    greeting: "Muraho ❄️",
    examples: [
      "Sobanura uko paradigm zirindwi zikora.",
      "Vuga ku itandukaniro hagati ya Prolog na Mercury.",
      "Mpa urugero rw'inkuru ngufi mu Kinyarwanda.",
    ],
    pipeline: "Paradigm zirindwi",
    send: "Ohereza",
    brainTab: "Ubwonko",
    knowledgeTab: "Dosiye",
    saveChanges: "Bika",
    upload: "Ohereza dosiye",
    close: "Funga",
    saved: "Ubwonko bwavuguruwe ❄️",
    uploadOk: "Dosiye yakiriwe ❄️",
    error: "Habayeho ikosa",
    selectMessage: "Hitamo ubutumwa kugira ngo urebe paradigm.",
    dragDrop: "Shyira dosiye .txt cyangwa .md hano",
    preview: "Reba",
  },
} as const;