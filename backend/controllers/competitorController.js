const Competitor = require('../models/Competitor');
const { sendSuccess } = require('../utils/sendResponse');
const { runScan } = require('../tasks/cronJobs');

exports.create = async (req, res, next) => {
  try {
    const { name, website, rss, selectors } = req.body;

    // Create competitor
    const comp = new Competitor({  userId: req.user.id, name, website, rss, selectors, active: true });
    await comp.save();

    // Trigger instant scan for this new competitor
    try {
      await runScan([comp]); // pass an array with just the new competitor
      console.log(`Instant scan completed for ${comp.name}`);
    } catch (scanErr) {
      console.warn(`Instant scan failed for ${comp.name}:`, scanErr.message);
    }

    return sendSuccess(res, { competitor: comp }, 'Competitor added & updates fetched', 201);
  } catch (err) { 
    next(err); 
  }
};

//backup one this code
//     // Create competitor
//     const comp = new Competitor({ name, website, rss, selectors, active: true });
//     await comp.save();

//     // Trigger instant scan for this new competitor
//     try {
//       await runScan([comp]); // pass an array with just the new competitor
//       console.log(`Instant scan completed for ${comp.name}`);
//     } catch (scanErr) {
//       console.warn(`Instant scan failed for ${comp.name}:`, scanErr.message);
//     }

//     return sendSuccess(res, { competitor: comp }, 'Competitor added & updates fetched', 201);
//   } catch (err) { 
//     next(err); 
//   }
// };


// exports.create = async (req, res, next) => {
//   try {
//     const { name, website, rss, selectors } = req.body;
//     const comp = new Competitor({ name, website, rss, selectors });
//     await comp.save();
//     return sendSuccess(res, { competitor: comp }, 'Competitor added', 201);
//   } catch (err) { next(err); }
// };

exports.list = async (req, res, next) => {
  try {
    const list = await Competitor.find({ userId: req.user.id })
  .sort({ createdAt: -1 });

    //backup
    // const list = await Competitor.find().sort({ createdAt: -1 });
    return sendSuccess(res, { competitors: list }, 'List fetched');
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    await Competitor.findOneAndDelete({ _id: id, userId: req.user.id });

    // backup
    // await Competitor.findByIdAndDelete(id);
    return sendSuccess(res, {}, 'Deleted');
  } catch (err) { next(err); }
};
