export const CATEGORIES = [
  {
    id: "algebra",
    name: "Algebra",
    icon: "Variable",
    color: "from-blue-500 to-blue-600",
    bgLight: "bg-blue-50",
    textColor: "text-blue-600",
    description: "Master the language of mathematics",
    topics: [
      { id: "variables_expressions", name: "Variables & Expressions", difficulty: "beginner", videoSearch: "algebra variables and expressions tutorial" },
      { id: "solving_equations", name: "Solving Equations", difficulty: "beginner", videoSearch: "solving algebraic equations step by step" },
      { id: "polynomials", name: "Polynomials", difficulty: "intermediate", videoSearch: "polynomials algebra tutorial" },
      { id: "factoring", name: "Factoring", difficulty: "intermediate", videoSearch: "factoring polynomials tutorial" },
      { id: "quadratic_equations", name: "Quadratic Equations", difficulty: "advanced", videoSearch: "quadratic equations tutorial" },
    ]
  },
  {
    id: "linear_equations",
    name: "Linear Equations & Inequalities",
    icon: "TrendingUp",
    color: "from-emerald-500 to-emerald-600",
    bgLight: "bg-emerald-50",
    textColor: "text-emerald-600",
    description: "Lines, slopes, and systems",
    topics: [
      { id: "graphing_lines", name: "Graphing Lines", difficulty: "beginner", videoSearch: "graphing linear equations tutorial" },
      { id: "slope_intercept", name: "Slope-Intercept Form", difficulty: "beginner", videoSearch: "slope intercept form tutorial" },
      { id: "systems_equations", name: "Systems of Equations", difficulty: "intermediate", videoSearch: "systems of equations tutorial" },
      { id: "linear_inequalities", name: "Linear Inequalities", difficulty: "intermediate", videoSearch: "linear inequalities tutorial" },
      { id: "absolute_value", name: "Absolute Value Equations", difficulty: "advanced", videoSearch: "absolute value equations tutorial" },
    ]
  },
  {
    id: "advanced_algebra",
    name: "Advanced Algebra",
    icon: "Sigma",
    color: "from-purple-500 to-purple-600",
    bgLight: "bg-purple-50",
    textColor: "text-purple-600",
    description: "Complex algebraic concepts",
    topics: [
      { id: "functions", name: "Functions & Relations", difficulty: "intermediate", videoSearch: "functions in algebra tutorial" },
      { id: "exponential", name: "Exponential Functions", difficulty: "intermediate", videoSearch: "exponential functions tutorial" },
      { id: "logarithms", name: "Logarithms", difficulty: "advanced", videoSearch: "logarithms tutorial" },
      { id: "complex_numbers", name: "Complex Numbers", difficulty: "advanced", videoSearch: "complex numbers algebra tutorial" },
      { id: "sequences_series", name: "Sequences & Series", difficulty: "advanced", videoSearch: "sequences and series tutorial" },
    ]
  },
  {
    id: "data_analysis",
    name: "Problem Solving & Data Analysis",
    icon: "BarChart3",
    color: "from-amber-500 to-amber-600",
    bgLight: "bg-amber-50",
    textColor: "text-amber-600",
    description: "Statistics, probability & problem solving",
    topics: [
      { id: "mean_median_mode", name: "Mean, Median & Mode", difficulty: "beginner", videoSearch: "mean median mode tutorial" },
      { id: "probability", name: "Probability Basics", difficulty: "beginner", videoSearch: "probability basics math tutorial" },
      { id: "data_interpretation", name: "Data Interpretation", difficulty: "intermediate", videoSearch: "data interpretation statistics tutorial" },
      { id: "standard_deviation", name: "Standard Deviation", difficulty: "advanced", videoSearch: "standard deviation tutorial" },
      { id: "regression", name: "Regression Analysis", difficulty: "advanced", videoSearch: "regression analysis tutorial" },
    ]
  },
  {
    id: "ratios_rates",
    name: "Ratios, Rates & Percentages",
    icon: "Percent",
    color: "from-rose-500 to-rose-600",
    bgLight: "bg-rose-50",
    textColor: "text-rose-600",
    description: "Proportional reasoning mastery",
    topics: [
      { id: "ratios_intro", name: "Introduction to Ratios", difficulty: "beginner", videoSearch: "ratios introduction math tutorial" },
      { id: "unit_rates", name: "Unit Rates", difficulty: "beginner", videoSearch: "unit rates math tutorial" },
      { id: "percentages", name: "Percentages", difficulty: "beginner", videoSearch: "percentages math tutorial" },
      { id: "proportions", name: "Proportions", difficulty: "intermediate", videoSearch: "proportions math tutorial" },
      { id: "percent_change", name: "Percent Change & Applications", difficulty: "intermediate", videoSearch: "percent change applications tutorial" },
    ]
  },
  {
    id: "geometry",
    name: "Geometry & Trigonometry",
    icon: "Triangle",
    color: "from-cyan-500 to-cyan-600",
    bgLight: "bg-cyan-50",
    textColor: "text-cyan-600",
    description: "Shapes, angles, and spatial reasoning",
    topics: [
      { id: "angles_lines", name: "Angles & Lines", difficulty: "beginner", videoSearch: "angles and lines geometry tutorial" },
      { id: "triangles", name: "Triangles & Properties", difficulty: "beginner", videoSearch: "triangles properties geometry tutorial" },
      { id: "circles", name: "Circles", difficulty: "intermediate", videoSearch: "circles geometry tutorial" },
      { id: "area_volume", name: "Area & Volume", difficulty: "intermediate", videoSearch: "area and volume geometry tutorial" },
      { id: "coordinate_geometry", name: "Coordinate Geometry", difficulty: "advanced", videoSearch: "coordinate geometry tutorial" },
    ]
  },
  {
    id: "shapes_properties",
    name: "Geometric Shapes & Properties",
    icon: "Hexagon",
    color: "from-indigo-500 to-indigo-600",
    bgLight: "bg-indigo-50",
    textColor: "text-indigo-600",
    description: "Deep dive into geometric shapes",
    topics: [
      { id: "polygons", name: "Polygons", difficulty: "beginner", videoSearch: "polygons geometry tutorial" },
      { id: "quadrilaterals", name: "Quadrilaterals", difficulty: "intermediate", videoSearch: "quadrilaterals properties tutorial" },
      { id: "congruence", name: "Congruence & Similarity", difficulty: "intermediate", videoSearch: "congruence similarity geometry tutorial" },
      { id: "transformations", name: "Transformations", difficulty: "advanced", videoSearch: "geometric transformations tutorial" },
      { id: "proofs", name: "Geometric Proofs", difficulty: "advanced", videoSearch: "geometric proofs tutorial" },
    ]
  },
  {
    id: "trig_functions",
    name: "Trigonometric Functions",
    icon: "Waves",
    color: "from-teal-500 to-teal-600",
    bgLight: "bg-teal-50",
    textColor: "text-teal-600",
    description: "Sin, cos, tan and beyond",
    topics: [
      { id: "trig_ratios", name: "Trigonometric Ratios", difficulty: "intermediate", videoSearch: "trigonometric ratios sin cos tan tutorial" },
      { id: "unit_circle", name: "Unit Circle", difficulty: "intermediate", videoSearch: "unit circle trigonometry tutorial" },
      { id: "trig_identities", name: "Trigonometric Identities", difficulty: "advanced", videoSearch: "trigonometric identities tutorial" },
      { id: "inverse_trig", name: "Inverse Trigonometric Functions", difficulty: "advanced", videoSearch: "inverse trigonometric functions tutorial" },
      { id: "trig_applications", name: "Applications of Trigonometry", difficulty: "advanced", videoSearch: "applications of trigonometry tutorial" },
    ]
  }
];

export function getTopicsForLevel(level) {
  const difficultyMap = {
    beginner: ["beginner"],
    intermediate: ["beginner", "intermediate"],
    advanced: ["beginner", "intermediate", "advanced"]
  };
  const allowed = difficultyMap[level] || ["beginner"];

  return CATEGORIES.map(cat => ({
    ...cat,
    topics: cat.topics.filter(t => allowed.includes(t.difficulty))
  }));
}

export function getAllTopics() {
  return CATEGORIES.flatMap(cat => cat.topics.map(t => ({ ...t, category: cat.name, categoryId: cat.id })));
}

export function getTopicById(topicId) {
  for (const cat of CATEGORIES) {
    const topic = cat.topics.find(t => t.id === topicId);
    if (topic) return { ...topic, category: cat.name, categoryId: cat.id, categoryColor: cat.color, categoryBgLight: cat.bgLight, categoryTextColor: cat.textColor };
  }
  return null;
}

export function getCategoryById(categoryId) {
  return CATEGORIES.find(c => c.id === categoryId);
}