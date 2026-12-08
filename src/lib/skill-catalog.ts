export const WATER_CREDIT_SLUG = "water-credit-ai";

export type SkillCatalogTechnology = {
  name: string;
  level: number;
  projectSlugs?: string[];
};

export type SkillCatalogBlock = {
  slug: string;
  titleFr: string;
  titleEn: string;
  descriptionFr: string;
  descriptionEn: string;
  order: number;
  technologies: SkillCatalogTechnology[];
};

/**
 * Catalogue conservateur : les technologies ajoutées sans projet associé
 * commencent au niveau 1 (« Notions »). Les niveaux peuvent être ajustés
 * ensuite dans le back-office. Seul Flutter est relié à Water Credit AI,
 * conformément à la portée réellement implémentée de l'application.
 */
export const recommendedSkillCatalog: SkillCatalogBlock[] = [
  {
    slug: "full-stack",
    titleFr: "Développement Full Stack",
    titleEn: "Full Stack Development",
    descriptionFr: "Conception et développement d'applications web et logicielles, du frontend au backend.",
    descriptionEn: "Design and development of web and software applications, from frontend to backend.",
    order: 1,
    technologies: [
      { name: "Next.js / React", level: 4 },
      { name: "TypeScript", level: 4 },
      { name: "Tailwind CSS", level: 4 },
      { name: "Node.js", level: 3 },
      { name: "Prisma ORM", level: 3 },
      { name: "MySQL / PostgreSQL", level: 3 },
      { name: "Git / GitHub", level: 4 },
      { name: "NextAuth.js", level: 2 },
      { name: "FastAPI", level: 1 },
      { name: "Java", level: 1 },
      { name: "Linux", level: 1 }
    ]
  },
  {
    slug: "geomatique-sig",
    titleFr: "Géomatique & SIG",
    titleEn: "Geomatics & GIS",
    descriptionFr: "Analyse, traitement et modélisation de données géospatiales avec des outils SIG.",
    descriptionEn: "Analysis, processing and modelling of geospatial data using GIS tools.",
    order: 2,
    technologies: [
      { name: "QGIS", level: 4 },
      { name: "PostGIS", level: 3 },
      { name: "Analyse spatiale", level: 4 },
      { name: "Leaflet / Mapbox GL", level: 1 },
      { name: "Modélisation de données géographiques", level: 4 },
      { name: "ArcGIS Pro / ArcMap", level: 1 },
      { name: "PyQGIS", level: 1 },
      { name: "FME", level: 1 }
    ]
  },
  {
    slug: "geoai-data-science",
    titleFr: "GeoAI & Data Science",
    titleEn: "GeoAI & Data Science",
    descriptionFr: "Traitement et analyse de données, avec une attention particulière aux données spatiales.",
    descriptionEn: "Data processing and analysis, with a particular focus on spatial data.",
    order: 3,
    technologies: [
      { name: "Python", level: 4 },
      { name: "Machine Learning", level: 3 },
      { name: "Big Data Spatial", level: 3 },
      { name: "APIs géospatiales", level: 3 },
      { name: "pandas", level: 1 },
      { name: "NumPy", level: 1 },
      { name: "GeoPandas", level: 1 },
      { name: "xarray", level: 1 },
      { name: "Dask", level: 1 },
      { name: "scikit-learn", level: 1 },
      { name: "Kafka", level: 1 },
      { name: "Matlab", level: 1 },
      { name: "Spark / Sedona", level: 1 },
      { name: "BigQuery", level: 1 }
    ]
  },
  {
    slug: "satellites-imagerie",
    titleFr: "Satellites & Imagerie",
    titleEn: "Satellites & Imagery",
    descriptionFr: "Exploitation de l'imagerie satellite et des indices spectraux pour l'analyse environnementale.",
    descriptionEn: "Use of satellite imagery and spectral indices for environmental analysis.",
    order: 4,
    technologies: [
      { name: "Télédétection", level: 4 },
      { name: "NDVI / NDWI (indices spectraux)", level: 4 },
      { name: "Imagerie satellite (Sentinel/Landsat)", level: 3 },
      { name: "Google Earth Engine", level: 1 },
      { name: "Sentinel-1 (SAR)", level: 1 },
      { name: "Open Data Cube", level: 1 }
    ]
  },
  {
    slug: "mobile-development",
    titleFr: "Développement mobile",
    titleEn: "Mobile Development",
    descriptionFr: "Développement d'applications mobiles.",
    descriptionEn: "Mobile application development.",
    order: 5,
    technologies: [
      { name: "Flutter", level: 1, projectSlugs: [WATER_CREDIT_SLUG] }
    ]
  },
  {
    slug: "bim-3d",
    titleFr: "BIM & Données 3D",
    titleEn: "BIM & 3D Data",
    descriptionFr: "Outils de modélisation et de traitement de données 3D.",
    descriptionEn: "Tools for modelling and processing 3D data.",
    order: 6,
    technologies: [
      { name: "Revit", level: 1 },
      { name: "CloudCompare", level: 1 }
    ]
  }
];
