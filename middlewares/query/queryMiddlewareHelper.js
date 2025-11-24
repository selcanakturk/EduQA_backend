const searchHelper = (titleField, contentField, req) => {
  const searchKey = req.query.search || "";

  if (searchKey) {
    const regexQuery = { $regex: searchKey, $options: "i" };

    const conditions = [];
    if (titleField) conditions.push({ [titleField]: regexQuery });
    if (contentField) conditions.push({ [contentField]: regexQuery });

    return { $or: conditions };
  }

  return {};
};

const dateRangeHelper = (query, req) => {
  const dateRange = req.query.dateRange;
  if (!dateRange) return query;

  const now = new Date();
  let startDate;

  switch (dateRange) {
    case "today":
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;
    case "week":
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 7);
      break;
    case "month":
      startDate = new Date(now);
      startDate.setMonth(now.getMonth() - 1);
      break;
    case "year":
      startDate = new Date(now);
      startDate.setFullYear(now.getFullYear() - 1);
      break;
    default:
      return query;
  }

  // Eğer query'de zaten createdAt varsa merge et, yoksa yeni oluştur
  if (query.createdAt) {
    if (query.createdAt.$gte) {
      query.createdAt.$gte = startDate > query.createdAt.$gte ? startDate : query.createdAt.$gte;
    } else {
      query.createdAt.$gte = startDate;
    }
  } else {
    query.createdAt = { $gte: startDate };
  }
  return query;
};

const minLikesHelper = (query, req) => {
  const minLikes = parseInt(req.query.minLikes);
  if (!isNaN(minLikes) && minLikes > 0) {
    query.likeCount = { $gte: minLikes };
  }
  return query;
};

const minAnswersHelper = (query, req) => {
  const minAnswers = parseInt(req.query.minAnswers);
  if (!isNaN(minAnswers) && minAnswers > 0) {
    query.answerCount = { $gte: minAnswers };
  }
  return query;
};
const populateHelper = (query, population) => {
  return query.populate(population);
}

const sortHelper = (sortType) => {
  let sortCriteria = {};

  switch (sortType) {
    case "most_liked":
      sortCriteria = { likeCount: -1, createdAt: -1 };
      break;
    case "most_answered":
      sortCriteria = { answerCount: -1, createdAt: -1 };
      break;
    case "oldest":
      sortCriteria = { createdAt: 1 };
      break;
    case "title_asc":
      sortCriteria = { title: 1 };
      break;
    case "title_desc":
      sortCriteria = { title: -1 };
      break;
    case "solved_newest":
      sortCriteria = { solved: -1, createdAt: -1 };
      break;
    case "unsolved_newest":
      sortCriteria = { solved: 1, createdAt: -1 };
      break;
    case "newest":
    default:
      sortCriteria = { createdAt: -1 };
      break;
  }

  return sortCriteria;
};

const paginationHelper = (req) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10; // Default 10, frontend'den gönderilebilir
  const skip = (page - 1) * limit;

  return { page, limit, skip };
};

module.exports = {
  searchHelper,
  sortHelper,
  paginationHelper,
  populateHelper,
  dateRangeHelper,
  minLikesHelper,
  minAnswersHelper
};