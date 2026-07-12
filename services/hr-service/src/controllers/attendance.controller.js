const { Attendance } = require('../models/HR.model');
const { parsePagination, buildPaginationMeta } = require('../../../../shared/src/utils/pagination');
const { sendSuccess, sendCreated, sendPaginated, sendError } = require('../../../../shared/src/utils/response');
const { HTTP_STATUS } = require('../../../../shared/src/constants/statusCodes');

async function checkIn(req, res, next) {
  try {
    const { employeeId } = req.body;
    const today = new Date(); today.setHours(0,0,0,0);
    const existing = await Attendance.findOne({ employeeId, date: today });
    if (existing) return sendError(res, 'Already checked in today', HTTP_STATUS.CONFLICT);
    const record = await Attendance.create({ employeeId, date: today, checkIn: new Date(), status: 'present', markedBy: req.headers['x-user-id'] });
    sendCreated(res, record, 'Checked in successfully');
  } catch (err) { next(err); }
}

async function checkOut(req, res, next) {
  try {
    const { employeeId } = req.body;
    const today = new Date(); today.setHours(0,0,0,0);
    const record = await Attendance.findOne({ employeeId, date: today });
    if (!record) return sendError(res, 'No check-in found for today', HTTP_STATUS.NOT_FOUND);
    if (record.checkOut) return sendError(res, 'Already checked out', HTTP_STATUS.CONFLICT);
    record.checkOut = new Date();
    await record.save();
    sendSuccess(res, record, `Checked out. Work hours: ${record.workHours}h`);
  } catch (err) { next(err); }
}

async function listAttendance(req, res, next) {
  try {
    const { page, limit, skip, sort } = parsePagination(req.query);
    const filter = {};
    if (req.query.employeeId) filter.employeeId = req.query.employeeId;
    if (req.query.date) {
      const d = new Date(req.query.date); d.setHours(0,0,0,0);
      const e = new Date(d); e.setHours(23,59,59,999);
      filter.date = { $gte: d, $lte: e };
    }
    if (req.query.month && req.query.year) {
      const start = new Date(req.query.year, req.query.month - 1, 1);
      const end   = new Date(req.query.year, req.query.month, 0, 23, 59, 59);
      filter.date = { $gte: start, $lte: end };
    }
    const [records, total] = await Promise.all([
      Attendance.find(filter).sort(sort).skip(skip).limit(limit).populate('employeeId', 'firstName lastName email'),
      Attendance.countDocuments(filter),
    ]);
    sendPaginated(res, records, buildPaginationMeta(total, page, limit));
  } catch (err) { next(err); }
}

async function markAttendance(req, res, next) {
  try {
    const { employeeId, date, status, notes } = req.body;
    const d = new Date(date); d.setHours(0,0,0,0);
    const record = await Attendance.findOneAndUpdate(
      { employeeId, date: d },
      { status, notes, markedBy: req.headers['x-user-id'] },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    sendSuccess(res, record, 'Attendance marked');
  } catch (err) { next(err); }
}

module.exports = { checkIn, checkOut, listAttendance, markAttendance };
