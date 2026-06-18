import { useState } from 'react';

type ReportStatus = 'pending' | 'processing' | 'resolved' | 'dismissed';

interface Report {
  id: number;
  reporter: string;
  reporterAvatar: string;
  targetTitle: string;
  targetAuthor: string;
  reason: string;
  detail: string;
  time: string;
  status: ReportStatus;
  category: string;
}

const statusConfig: Record<ReportStatus, { label: string; color: string; dotColor: string }> = {
  pending: { label: '待处理', color: 'bg-amber-100 text-amber-700', dotColor: 'bg-amber-400' },
  processing: { label: '处理中', color: 'bg-blue-100 text-blue-700', dotColor: 'bg-blue-400' },
  resolved: { label: '已解决', color: 'bg-[#E8F3ED] text-[#2F7D5A]', dotColor: 'bg-[#2F7D5A]' },
  dismissed: { label: '已驳回', color: 'bg-gray-100 text-gray-500', dotColor: 'bg-gray-400' },
};

const reasonLabels: Record<string, string> = {
  spam: '垃圾广告',
  abuse: '辱骂骚扰',
  inappropriate: '不当内容',
  fraud: '虚假信息',
  copyright: '侵权内容',
  other: '其他',
};

export default function AdminReportsPage() {
  const [activeFilter, setActiveFilter] = useState<ReportStatus | 'all'>('all');
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  const reports: Report[] = [
    { id: 1, reporter: '张同学', reporterAvatar: '张', targetTitle: '校园外卖代购服务', targetAuthor: '跑腿小王', reason: 'spam', detail: '该帖子属于商业广告，在校园平台上发布代购服务涉嫌违规经营，且多次被不同用户举报。', time: '30分钟前', status: 'pending', category: 'cat-service' },
    { id: 2, reporter: '李同学', reporterAvatar: '李', targetTitle: '二手教材转让群', targetAuthor: '毕业学长', reason: 'fraud', detail: '群内有人借转让教材名义进行诈骗，已有同学反映被骗。建议立即处理该帖并提醒用户。', time: '1小时前', status: 'pending', category: 'cat-service' },
    { id: 3, reporter: '王小花', reporterAvatar: '王', targetTitle: '某社团招新帖', targetAuthor: '某社团', reason: 'inappropriate', detail: '帖子中包含不当言论，对其他社团有贬低性描述，容易引发社团间矛盾。', time: '2小时前', status: 'processing', category: 'cat-club' },
    { id: 4, reporter: '赵同学', reporterAvatar: '赵', targetTitle: '图书馆自习室预约攻略', targetAuthor: '学霸小李', reason: 'copyright', detail: '该攻略部分内容抄袭自本人之前发布的帖子，未经授权使用。', time: '3小时前', status: 'pending', category: 'cat-study' },
    { id: 5, reporter: '刘同学', reporterAvatar: '刘', targetTitle: '校园周边美食推荐', targetAuthor: '美食达人', reason: 'spam', detail: '疑似商家推广，内容过于商业化，不像真实学生体验。', time: '5小时前', status: 'resolved', category: 'cat-food' },
    { id: 6, reporter: '陈同学', reporterAvatar: '陈', targetTitle: '失物招领-手机', targetAuthor: '好心人', reason: 'other', detail: '该失物招领帖描述的手机特征与我丢失的手机完全一致，但发帖人拒绝归还。', time: '6小时前', status: 'processing', category: 'cat-lostFound' },
    { id: 7, reporter: '周同学', reporterAvatar: '周', targetTitle: '周末派对邀请', targetAuthor: '派对达人', reason: 'inappropriate', detail: '帖子内容涉及校外非正规场所聚会，可能存在安全隐患。', time: '8小时前', status: 'dismissed', category: 'cat-event' },
  ];

  const filteredReports = activeFilter === 'all' ? reports : reports.filter((r) => r.status === activeFilter);

  const statusCounts = {
    all: reports.length,
    pending: reports.filter((r) => r.status === 'pending').length,
    processing: reports.filter((r) => r.status === 'processing').length,
    resolved: reports.filter((r) => r.status === 'resolved').length,
    dismissed: reports.filter((r) => r.status === 'dismissed').length,
  };

  return (
    <div className="space-y-5">
      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { key: 'pending' as const, label: '待处理', icon: '⏳', color: 'border-amber-200 bg-amber-50' },
          { key: 'processing' as const, label: '处理中', icon: '🔄', color: 'border-blue-200 bg-blue-50' },
          { key: 'resolved' as const, label: '已解决', icon: '✅', color: 'border-[#2F7D5A]/30 bg-[#E8F3ED]' },
          { key: 'dismissed' as const, label: '已驳回', icon: '🚫', color: 'border-gray-200 bg-gray-50' },
        ].map((item) => (
          <div
            key={item.key}
            className={`p-4 rounded-2xl border ${item.color} transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 cursor-pointer`}
            onClick={() => setActiveFilter(item.key)}
          >
            <div className="flex items-center justify-between">
              <span className="text-2xl">{item.icon}</span>
              <span className="text-2xl font-bold text-[#17211C]">{statusCounts[item.key]}</span>
            </div>
            <p className="text-[#66736C] text-sm mt-1">{item.label}</p>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {(['all', 'pending', 'processing', 'resolved', 'dismissed'] as const).map((key) => (
          <button
            key={key}
            onClick={() => setActiveFilter(key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              activeFilter === key
                ? 'bg-[#2F7D5A] text-white shadow-md'
                : 'bg-[#F7F8F5] text-[#66736C] hover:bg-[#E8F3ED]'
            }`}
          >
            {key === 'all' ? '全部' : statusConfig[key].label}
            <span className="ml-1.5 text-xs opacity-70">{statusCounts[key]}</span>
          </button>
        ))}
      </div>

      {/* Reports List */}
      <div className="space-y-3">
        {filteredReports.map((report) => (
          <div
            key={report.id}
            className="bg-white rounded-2xl border border-[#E8F3ED] shadow-sm p-5 hover:shadow-md transition-all duration-300 cursor-pointer"
            onClick={() => setSelectedReport(report)}
          >
            <div className="flex items-start gap-4">
              {/* Reporter Avatar */}
              <div className="w-10 h-10 rounded-xl bg-[#E8F3ED] flex items-center justify-center text-[#2F7D5A] font-bold text-sm flex-shrink-0">
                {report.reporterAvatar}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${statusConfig[report.status].color}`}>
                    <span className={`inline-block w-1.5 h-1.5 rounded-full ${statusConfig[report.status].dotColor} mr-1`} />
                    {statusConfig[report.status].label}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-red-50 text-red-600 border border-red-100">
                    {reasonLabels[report.reason]}
                  </span>
                </div>
                <p className="text-[#17211C] text-sm font-medium">
                  <span className="text-[#66736C]">举报了</span>「{report.targetTitle}」
                </p>
                <p className="text-[#66736C] text-xs mt-1 line-clamp-1">
                  {report.detail}
                </p>
                <div className="flex items-center gap-4 mt-2">
                  <span className="text-[#66736C] text-xs">举报人：{report.reporter}</span>
                  <span className="text-[#66736C] text-xs">帖子作者：{report.targetAuthor}</span>
                  <span className="text-[#66736C] text-xs">{report.time}</span>
                </div>
              </div>

              {/* Quick Actions */}
              {report.status === 'pending' && (
                <div className="flex gap-2 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button className="px-3 py-2 rounded-xl bg-[#F7F8F5] text-[#66736C] text-xs font-medium hover:bg-[#E8F3ED] transition-colors duration-200">
                    驳回
                  </button>
                  <button className="px-3 py-2 rounded-xl bg-amber-500 text-white text-xs font-medium hover:bg-amber-600 transition-colors duration-200 shadow-sm">
                    警告
                  </button>
                  <button className="px-3 py-2 rounded-xl bg-red-500 text-white text-xs font-medium hover:bg-red-600 transition-colors duration-200 shadow-sm">
                    删除帖子
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Report Detail Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 overflow-hidden">
            {/* Modal Header */}
            <div className="p-6 border-b border-[#E8F3ED]">
              <div className="flex items-center justify-between">
                <h3 className="text-[#17211C] font-semibold text-base">举报详情</h3>
                <button
                  onClick={() => setSelectedReport(null)}
                  className="w-8 h-8 rounded-lg hover:bg-[#F7F8F5] flex items-center justify-center text-[#66736C] transition-colors duration-200"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5">
              {/* Status & Reason */}
              <div className="flex items-center gap-3">
                <span className={`text-xs px-3 py-1 rounded-full ${statusConfig[selectedReport.status].color}`}>
                  {statusConfig[selectedReport.status].label}
                </span>
                <span className="text-xs px-3 py-1 rounded-full bg-red-50 text-red-600 border border-red-100">
                  {reasonLabels[selectedReport.reason]}
                </span>
              </div>

              {/* Reporter Info */}
              <div className="p-4 rounded-xl bg-[#F7F8F5]">
                <p className="text-[#66736C] text-xs mb-2">举报人信息</p>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-[#2F7D5A] font-bold text-xs shadow-sm">
                    {selectedReport.reporterAvatar}
                  </div>
                  <div>
                    <p className="text-[#17211C] text-sm font-medium">{selectedReport.reporter}</p>
                    <p className="text-[#66736C] text-xs">{selectedReport.time}</p>
                  </div>
                </div>
              </div>

              {/* Target Post */}
              <div className="p-4 rounded-xl border border-[#E8F3ED]">
                <p className="text-[#66736C] text-xs mb-2">被举报帖子</p>
                <p className="text-[#17211C] text-sm font-medium">{selectedReport.targetTitle}</p>
                <p className="text-[#66736C] text-xs mt-1">作者：{selectedReport.targetAuthor}</p>
              </div>

              {/* Report Detail */}
              <div>
                <p className="text-[#66736C] text-xs mb-2">举报详情</p>
                <p className="text-[#17211C] text-sm leading-relaxed">{selectedReport.detail}</p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-[#E8F3ED] flex gap-3 justify-end">
              {selectedReport.status === 'pending' && (
                <>
                  <button
                    onClick={() => setSelectedReport(null)}
                    className="px-5 py-2.5 rounded-xl bg-[#F7F8F5] text-[#66736C] text-sm font-medium hover:bg-[#E8F3ED] transition-colors duration-200"
                  >
                    驳回举报
                  </button>
                  <button
                    onClick={() => setSelectedReport(null)}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 text-white text-sm font-medium hover:bg-amber-600 transition-colors duration-200 shadow-sm"
                  >
                    警告作者
                  </button>
                  <button
                    onClick={() => setSelectedReport(null)}
                    className="px-5 py-2.5 rounded-xl bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition-colors duration-200 shadow-sm"
                  >
                    删除帖子
                  </button>
                </>
              )}
              {selectedReport.status === 'processing' && (
                <button
                  onClick={() => setSelectedReport(null)}
                  className="px-5 py-2.5 rounded-xl bg-[#2F7D5A] text-white text-sm font-medium hover:bg-[#256b4c] transition-colors duration-200 shadow-sm"
                >
                  标记已解决
                </button>
              )}
              {selectedReport.status !== 'pending' && selectedReport.status !== 'processing' && (
                <button
                  onClick={() => setSelectedReport(null)}
                  className="px-5 py-2.5 rounded-xl bg-[#F7F8F5] text-[#66736C] text-sm font-medium hover:bg-[#E8F3ED] transition-colors duration-200"
                >
                  关闭
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
