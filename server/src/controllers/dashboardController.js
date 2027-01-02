import Project from '../models/Project.js'
import Skill from '../models/Skill.js'
import Certificate from '../models/Certificate.js'
import Message from '../models/Message.js'
import Analytics from '../models/Analytics.js'
import ActivityLog from '../models/ActivityLog.js'
import Service from '../models/Service.js'

export async function getDashboard(req, res, next) {
  try {
    const [projectCount, publishedProjects, draftProjects, skillCount, serviceCount, certificateCount, messageCount, unreadCount] =
      await Promise.all([
        Project.countDocuments(),
        Project.countDocuments({ published: true }),
        Project.countDocuments({ published: false }),
        Skill.countDocuments(),
        Service.countDocuments(),
        Certificate.countDocuments(),
        Message.countDocuments(),
        Message.countDocuments({ isRead: false }),
      ])

    const monthStart = new Date()
    monthStart.setUTCDate(1)
    monthStart.setUTCHours(0, 0, 0, 0)
    const [recentMessages, recentActivity, monthlyInquiries, pageViews, uniqueSessions] = await Promise.all([
      Message.find().sort({ createdAt: -1 }).limit(6).select('name email inquiryType message status isRead isStarred createdAt notificationStatus').lean(),
      ActivityLog.find().sort({ createdAt: -1 }).limit(8).lean(),
      Message.aggregate([
        { $match: { createdAt: { $gte: monthStart } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Analytics.countDocuments({ eventType: 'page_view' }),
      Analytics.distinct('sessionHash', { eventType: 'page_view', sessionHash: { $ne: null } }),
    ])

    res.json({
      success: true,
      data: {
        statistics: {
          totalProjects: projectCount,
          publishedProjects,
          draftProjects,
          totalMessages: messageCount,
          unreadMessages: unreadCount,
          totalSkills: skillCount,
          totalServices: serviceCount,
          totalCertificates: certificateCount,
          totalPageViews: pageViews,
          estimatedUniqueVisitors: uniqueSessions.length,
        },
        recentMessages,
        recentActivity,
        monthlyInquiryTrends: monthlyInquiries,
      },
    })
  } catch (error) {
    next(error)
  }
}
