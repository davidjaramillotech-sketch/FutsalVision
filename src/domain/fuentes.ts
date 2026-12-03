/**
 * Fuentes citadas dentro de la app. Los identificadores coinciden con el registro
 * de la skill futsal-research-evidence (S1, S3, …). `lectura` dice cuánto de la
 * fuente se revisó al compilar el registro: no todas se leyeron completas.
 */
export interface Fuente {
  id: string;
  titulo: string;
  organizacion: string;
  anio: string;
  tipo: string;
  lectura: "completa" | "consulta" | "resumen";
  url?: string;
}

export const FUENTES: Record<string, Fuente> = {
  S1: {
    id: "S1",
    titulo: "Futsal Laws of the Game 2025-26",
    organizacion: "FIFA (copia alojada por la federación turca)",
    anio: "2025",
    tipo: "Reglamento oficial",
    lectura: "completa",
    url: "https://www.tff.org/Resources/TFF/Documents/MHK/2025-2026/futsal-laws-of-the-game.pdf",
  },
  S24: {
    id: "S24",
    titulo: "Futsal Laws of the Game 2026-27",
    organizacion: "FIFA (copia alojada por la Confederación Asiática, AFC)",
    anio: "2026",
    tipo: "Reglamento oficial, en vigor desde el 22 de octubre de 2026",
    lectura: "consulta",
    url: "https://assets.the-afc.com/downloads/referees/Futsal-Laws-of-the-Game-2026-2027_EN.pdf",
  },
  S25: {
    id: "S25",
    titulo: "Futsal: control under pressure",
    organizacion: "FIFA Training Centre (José Venancio López)",
    anio: "2023",
    tipo: "Sesión de entrenamiento oficial de futsal",
    lectura: "completa",
    url: "https://www.fifatrainingcentre.com/en/practice/futsal/block-1/control-under-pressure.php",
  },
  S26: {
    id: "S26",
    titulo: "Futsal: dribbling to beat an opponent",
    organizacion: "FIFA Training Centre (Jorge Braz)",
    anio: "2023",
    tipo: "Sesión de entrenamiento oficial de futsal",
    lectura: "completa",
    url: "https://www.fifatrainingcentre.com/en/practice/futsal/block-1/dribbling-to-beat-an-opponent.php",
  },
  S27: {
    id: "S27",
    titulo: "Futsal: passing to progress play",
    organizacion: "FIFA Training Centre (Graeme Dell)",
    anio: "2023",
    tipo: "Sesión de entrenamiento oficial de futsal",
    lectura: "completa",
    url: "https://www.fifatrainingcentre.com/en/practice/futsal/block-1/passing-to-progress-play.php",
  },
  S28: {
    id: "S28",
    titulo: "Futsal: shooting in tight spaces",
    organizacion: "FIFA Training Centre (Graeme Dell)",
    anio: "2023",
    tipo: "Sesión de entrenamiento oficial de futsal",
    lectura: "completa",
    url: "https://www.fifatrainingcentre.com/en/practice/futsal/block-1/shooting-in-tight-spaces.php",
  },
  S29: {
    id: "S29",
    titulo: "FIFA Futsal Fitness Manual",
    organizacion: "FIFA Global Football Development Division",
    anio: "2024",
    tipo: "Manual oficial de preparación física de futsal",
    lectura: "consulta",
    url: "https://www.fifatrainingcentre.com/media/native/community-area-document/resources/futsal/FIFA_Futsal_Fitness_Manual_EN.pdf",
  },
  S30: {
    id: "S30",
    titulo: "Futsal: 1-3 system, space and verticality",
    organizacion: "FIFA Training Centre",
    anio: "2024",
    tipo: "Sesión de entrenamiento oficial de futsal",
    lectura: "completa",
    url: "https://www.fifatrainingcentre.com/en/practice/futsal/block-5/1-3-system-space-and-verticality.php",
  },
  S31: {
    id: "S31",
    titulo: "Futsal: 3-1 system, role of the pivot",
    organizacion: "FIFA Training Centre",
    anio: "2024",
    tipo: "Sesión de entrenamiento oficial de futsal",
    lectura: "completa",
    url: "https://www.fifatrainingcentre.com/en/practice/futsal/block-5/3-1-system-role-of-the-pivot.php",
  },
  S32: {
    id: "S32",
    titulo: "Futsal: 4-0 system, creating space in behind",
    organizacion: "FIFA Training Centre",
    anio: "2024",
    tipo: "Sesión de entrenamiento oficial de futsal",
    lectura: "completa",
    url: "https://www.fifatrainingcentre.com/en/practice/futsal/block-5/4-0-system-creating-space-in-behind.php",
  },
  S33: {
    id: "S33",
    titulo: "Cómo entrenar la velocidad en fútbol sala: conceptos y 5 ejercicios con balón",
    organizacion: "Fútbol-Sala: La casa del entrenador (YouTube)",
    anio: "2025",
    tipo: "Vídeo de divulgación: se leyó la transcripción automática; las imágenes no se vieron",
    lectura: "consulta",
    url: "https://www.youtube.com/watch?v=OtsdH11G5gw",
  },
  S34: {
    id: "S34",
    titulo: "5 tareas para entrenar el 3vs2 en fútbol sala",
    organizacion: "Fútbol-Sala: La casa del entrenador (YouTube)",
    anio: "2026",
    tipo: "Vídeo de divulgación: se leyó la transcripción automática; las imágenes no se vieron",
    lectura: "consulta",
    url: "https://www.youtube.com/watch?v=IakY8aoNjWc",
  },
  S35: {
    id: "S35",
    titulo: "Cómo regatear en fútbol sala",
    organizacion: "DT Gabriel Villalba (YouTube)",
    anio: "2025",
    tipo: "Vídeo de divulgación: se leyó la transcripción automática; las imágenes no se vieron",
    lectura: "consulta",
    url: "https://www.youtube.com/watch?v=8X5j57YHPSw",
  },
  S3: {
    id: "S3",
    titulo: "FIFA Futsal Coaching Manual",
    organizacion: "FIFA Training Centre",
    anio: "2024",
    tipo: "Manual oficial",
    lectura: "consulta",
    url: "https://www.fifatrainingcentre.com/media/native/community-area-document/resources/futsal/FIFA_GFD_Futsal_Coaching_Manual_EN.pdf",
  },
  S4: {
    id: "S4",
    titulo: "FIFA Futsal Goalkeeping Coaching Manual",
    organizacion: "FIFA Training Centre",
    anio: "2024",
    tipo: "Manual oficial",
    lectura: "consulta",
    url: "https://www.fifatrainingcentre.com/media/native/community-area-document/resources/futsal/FIFA_GFD_Futsal_Goalkeeper_Manual_EN.pdf",
  },
  S6: {
    id: "S6",
    titulo: "Physical and Physiological Match-Play Demands and Player Characteristics in Futsal: A Systematic Review",
    organizacion: "Frontiers in Psychology",
    anio: "2020",
    tipo: "Revisión sistemática",
    lectura: "resumen",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7677190/",
  },
  S8: {
    id: "S8",
    titulo: "Effects of Strength and Speed Training Programs on Physical Performance in Futsal Players",
    organizacion: "Journal of Functional Morphology and Kinesiology",
    anio: "2026",
    tipo: "Revisión sistemática y metaanálisis",
    lectura: "resumen",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13214925/",
  },
  S10: {
    id: "S10",
    titulo: "Effects of Exercise-Based Programmes on Injury Incidence and Physical Outcomes in Futsal",
    organizacion: "Healthcare",
    anio: "2026",
    tipo: "Revisión sistemática y metaanálisis",
    lectura: "consulta",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13512685/",
  },
  S17: {
    id: "S17",
    titulo: "Injuries in Female Futsal Players: A Systematic Review",
    organizacion: "Sports",
    anio: "2024",
    tipo: "Revisión sistemática",
    lectura: "resumen",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11598481/",
  },
  S19: {
    id: "S19",
    titulo: "Psychobiological Changes during National Futsal Team Training Camps and Their Relationship with Training Load",
    organizacion: "International Journal of Environmental Research and Public Health",
    anio: "2020",
    tipo: "Estudio primario",
    lectura: "resumen",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7143129/",
  },
};

export const ETIQUETA_EVIDENCIA = {
  E: "Evidencia publicada",
  P: "Práctica de campo",
  H: "Hipótesis",
} as const;
