const Update = require('../models/Update');
const { sendSuccess } = require('../utils/sendResponse');

// Paginated & filterable updates
exports.list = async (req, res, next) => {
  try {
    let { page = 1, limit = 20, impact, competitor } = req.query;
    page = Number(page);
    limit = Number(limit);

     const filter = { userId: req.user.id };   // <-- important and u can remove for backup

     if (impact) filter.impact = impact;
    if (competitor) filter.competitor = competitor;

    // backup
     // const filter = {};
    // if (impact) filter.impact = impact;
    // if (competitor) filter.competitor = competitor;

    const updates = await Update.find(filter)
      .populate('competitor')
      .sort({ detectedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Update.countDocuments(filter);

    return sendSuccess(
      res,
      {
        updates,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      'Updates fetched'
    );
  } catch (err) {
    next(err);
  }
};

// Keep existing: recent 50 updates
exports.listRecent = async (req, res, next) => {
  try {
    const updates = await Update.find({ userId: req.user.id }) // <-- important
      .populate('competitor')
      .sort({ detectedAt: -1 })
      .limit(50);

    //backup
    // const updates = await Update.find()
    //   .populate('competitor')
    //   .sort({ detectedAt: -1 })
    //   .limit(50);

    return sendSuccess(res, { updates }, 'Recent updates');
  } catch (err) {
    next(err);
  }
};

// Keep existing: filtered by impact (for backward compatibility)
exports.listByImpact = async (req, res, next) => {
  try {
    const { impact } = req.query;
    
      const filter = { userId: req.user.id }; // <-- important
       if (impact) filter.impact = impact;

       
    //backend
    // const filter = impact ? { impact } : {};
    const updates = await Update.find(filter)
      .populate('competitor')
      .sort({ detectedAt: -1 })
      .limit(100);

    return sendSuccess(res, { updates }, 'Filtered updates');
  } catch (err) {
    next(err);
  }
};



// const Update = require('../models/Update');
// const { sendSuccess } = require('../utils/sendResponse');

// exports.listRecent = async (req, res, next) => {
//   try {
//     const updates = await Update.find().populate('competitor').sort({ detectedAt: -1 }).limit(50);
//     return sendSuccess(res, { updates }, 'Recent updates');
//   } catch (err) { next(err); }
// };

// exports.listByImpact = async (req, res, next) => {
//   try {
//     const { impact } = req.query; // ?impact=high
//     const filter = impact ? { impact } : {};
//     const updates = await Update.find(filter).populate('competitor').sort({ detectedAt: -1 }).limit(100);
//     return sendSuccess(res, { updates }, 'Filtered updates');
//   } catch (err) { next(err); }
// };
