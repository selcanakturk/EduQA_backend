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
  const populateHelper = (query,population) =>{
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
      case "newest":
      default:
        sortCriteria = { createdAt: -1 };
        break;
    }
  
    return sortCriteria;
  };

  const paginationHelper = (req) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const skip = (page - 1) * limit;
  
    return { page, limit, skip };
  };
  
  module.exports = {
    searchHelper,
    sortHelper,
    paginationHelper,
    populateHelper
  };