import { useState } from 'react';

const categoryColors: Record<string, string> = {
  'cat-food': 'bg-orange-100 text-orange-700 border-orange-200',
  'cat-event': 'bg-purple-100 text-purple-700 border-purple-200',
  'cat-service': 'bg-blue-100 text-blue-700 border-blue-200',
  'cat-study': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  'cat-lostFound': 'bg-rose-100 text-rose-700 border-rose-200',
  'cat-club': 'bg-amber-100 text-amber-700 border-amber-200',
};

const categoryLabels: Record<string, string> = {
  'cat-food': '美食',
  'cat-event': '活动',
  'cat-service': '服务',
  'cat-study': '学习',
  'cat-lostFound': '失物',
  'cat-club': '社团',
};

type FilterStatus = 'all' | 'pending' | 'approved' | 'rejected';

interface Post {
  id: number;
  title: string;
  author: string;
  avatar: string;
  category: string;
  content: string;
  time: string;
  status: 'pending' | 'approved' | 'rejected';
  images: number;
  reports: number;
}

export default function AdminReviewPage() {
  const [activeFilter, setActiveFilter] = useState<FilterStatus>('all');
  const [selectedPosts, setSelectedPosts] = useState<number[]>([]);
  const [previewPost, setPreviewPost] = useState<Post | null>(null);
  const [bulkAction, setBulkAction] = useState<string>('');

  const posts: Post[] = [
    { id: 1, title: '食堂二楼新开奶茶店测评', author: '吃货小王', avatar: '王', category: 'cat-food', content: '今天去试了食堂二楼新开的奶茶店，点了招牌芋泥波波，味道真的很不错！奶茶口感丝滑，芋泥很细腻，甜度刚刚好。价格也很实惠，中杯只要12元。推荐大家去试试~', time: '10分钟前', status: 'pending', images: 3, reports: 0 },
    { id: 2, title: '周末校园音乐节志愿者招募', author: '音乐社社长', avatar: '社', category: 'cat-event', content: '一年一度的校园音乐节即将来临！我们正在招募志愿者，负责场地布置、秩序维护等工作。志愿者可以获得音乐节免费门票和志愿者证书。有意向的同学请在本周五前报名。', time: '25分钟前', status: 'pending', images: 1, reports: 0 },
    { id: 3, title: '图书馆自习室预约攻略2026', author: '学霸小李', avatar: '李', category: 'cat-study', content: '整理了最新的图书馆自习室预约攻略，包括预约时间、热门时段、座位选择技巧等。希望对大家有帮助！', time: '1小时前', status: 'pending', images: 2, reports: 1 },
    { id: 4, title: '丢失一张蓝色校园卡', author: '着急的张同学', avatar: '张', category: 'cat-lostFound', content: '今天下午在三教附近丢失了一张蓝色校园卡，卡号尾号3892。捡到的同学请联系我，非常感谢！', time: '2小时前', status: 'pending', images: 0, reports: 0 },
    { id: 5, title: '二手教材转让群', author: '毕业学长', avatar: '学', category: 'cat-service', content: '建了一个二手教材转让群，即将毕业的学长学姐们可以把不用的教材转让给学弟学妹，价格优惠，环保又实惠。', time: '3小时前', status: 'pending', images: 0, reports: 2 },
    { id: 6, title: '街舞社秋季招新', author: '街舞社', avatar: '街', category: 'cat-club', content: '街舞社秋季招新开始啦！无论你是零基础还是大佬，都欢迎加入我们。每周三、五晚上在活动中心排练。', time: '4小时前', status: 'approved', images: 1, reports: 0 },
    { id: 7, title: '校园外卖代购服务', author: '跑腿小王', avatar: '跑', category: 'cat-service', content: '提供校园外卖代购服务，每单收取3元代购费。支持校内外所有餐厅。', time: '5小时前', status: 'rejected', images: 0, reports: 5 },
    { id: 8, title: '考研经验分享会', author: '研友会', avatar: '研', category: 'cat-study', content: '邀请了几位成功上岸的学长学姐分享考研经验，包括择校、复习规划、心态调整等话题。', time: '6小时前', status: 'approved', images: 1, reports: 0 },
  ];

  const filteredPosts = activeFilter === 'all' ? posts : posts.filter((p) => p.status === activeFilter);
  const pendingCount = posts.filter((p) => p.status === 'pending').length;
  const approvedCount = posts.filter((p) => p.status === 'approved').length;
  const rejectedCount = posts.filter((p) => p.status === 'rejected').length;

  const toggleSelect = (id: number) => {
    setSelectedPosts((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedPosts.length === filteredPosts.length) {
      setSelectedPosts([]);
    } else {
      setSelectedPosts(filteredPosts.map((p) => p.id));
    }
  };

  const handleBulkAction = () => {
    if (bulkAction && selectedPosts.length > 0) {
      setSelectedPosts([]);
      setBulkAction('');
    }
  };

  const filters: { key: FilterStatus; label: string; count: number; color: string }[] = [
    { key: 'all', label: '全部', count: posts.length, color: 'bg-[#F7F8F5] text-[#17211C]' },
    { key: 'pending', label: '待审核', count: pendingCount, color: 'bg-amber-100 text-amber-700' },
    { key: 'approved', label: '已通过', count: approvedCount, color: 'bg-[#E8F3ED] text-[#2F7D5A]' },
    { key: 'rejected', label: '已拒绝', count: rejectedCount, color: 'bg-red-100 text-red-600' },
  ];

  return (
    <div className="space-y-5">
      {/* Header & Filters */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {filters.map((filter) => (
            <button
              key={filter.key}
              onClick={() => {
                setActiveFilter(filter.key);
                setSelectedPosts([]);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeFilter === filter.key
                  ? 'bg-[#2F7D5A] text-white shadow-md'
                  : `${filter.color} hover:shadow-sm`
              }`}
            >
              {filter.label}
              <span
                className={`text-xs px-1.5 py-0.5 rounded-full ${
                  activeFilter === filter.key ? 'bg-white/20' : 'bg-white'
                }`}
              >
                {filter.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {selectedPosts.length > 0 && (
        <div className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-[#E8F3ED] shadow-sm animate-in">
          <span className="text-[#17211C] text-sm font-medium">
            已选择 {selectedPosts.length} 项
          </span>
          <div className="flex-1" />
          <select
            value={bulkAction}
            onChange={(e) => setBulkAction(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E8F3ED] text-sm text-[#17211C] bg-[#F7F8F5] focus:outline-none focus:ring-2 focus:ring-[#2F7D5A]/30"
          >
            <option value="">选择批量操作</option>
            <option value="approve">批量通过</option>
            <option value="reject">批量拒绝</option>
            <option value="delete">批量删除</option>
          </select>
          <button
            onClick={handleBulkAction}
            disabled={!bulkAction}
            className="px-4 py-2 rounded-xl bg-[#2F7D5A] text-white text-sm font-medium hover:bg-[#256b4c] transition-colors duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            执行
          </button>
          <button
            onClick={() => setSelectedPosts([])}
            className="px-4 py-2 rounded-xl bg-[#F7F8F5] text-[#66736C] text-sm font-medium hover:bg-[#E8F3ED] transition-colors duration-200"
          >
            取消
          </button>
        </div>
      )}

      {/* Select All */}
      <div className="flex items-center gap-3 px-1">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={selectedPosts.length === filteredPosts.length && filteredPosts.length > 0}
            onChange={toggleSelectAll}
            className="w-4 h-4 rounded border-[#E8F3ED] text-[#2F7D5A] focus:ring-[#2F7D5A]/30"
          />
          <span className="text-[#66736C] text-sm">全选</span>
        </label>
      </div>

      {/* Post Cards */}
      <div className="space-y-3">
        {filteredPosts.map((post) => (
          <div
            key={post.id}
            className={`bg-white rounded-2xl border shadow-sm transition-all duration-300 hover:shadow-md ${
              selectedPosts.includes(post.id) ? 'border-[#2F7D5A] ring-2 ring-[#2F7D5A]/10' : 'border-[#E8F3ED]'
            }`}
          >
            <div className="p-5">
              <div className="flex items-start gap-4">
                {/* Checkbox */}
                <input
                  type="checkbox"
                  checked={selectedPosts.includes(post.id)}
                  onChange={() => toggleSelect(post.id)}
                  className="mt-1 w-4 h-4 rounded border-[#E8F3ED] text-[#2F7D5A] focus:ring-[#2F7D5A]/30"
                />

                {/* Avatar */}
                <div className="w-10 h-10 rounded-xl bg-[#E8F3ED] flex items-center justify-center text-[#2F7D5A] font-bold text-sm flex-shrink-0">
                  {post.avatar}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${categoryColors[post.category]}`}>
                      {categoryLabels[post.category]}
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        post.status === 'pending'
                          ? 'bg-amber-100 text-amber-700'
                          : post.status === 'approved'
                          ? 'bg-[#E8F3ED] text-[#2F7D5A]'
                          : 'bg-red-100 text-red-600'
                      }`}
                    >
                      {post.status === 'pending' ? '待审核' : post.status === 'approved' ? '已通过' : '已拒绝'}
                    </span>
                    {post.reports > 0 && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-red-50 text-red-500">
                        {post.reports} 条举报
                      </span>
                    )}
                  </div>
                  <h4 className="text-[#17211C] font-medium text-sm">{post.title}</h4>
                  <p className="text-[#66736C] text-xs mt-1 line-clamp-2">{post.content}</p>
                  <div className="flex items-center gap-4 mt-2.5">
                    <span className="text-[#66736C] text-xs">{post.author}</span>
                    <span className="text-[#66736C] text-xs">{post.time}</span>
                    {post.images > 0 && (
                      <span className="text-[#66736C] text-xs flex items-center gap-1">
                        🖼 {post.images}张图片
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    onClick={() => setPreviewPost(post)}
                    className="px-3 py-2 rounded-xl bg-[#F7F8F5] text-[#66736C] text-xs font-medium hover:bg-[#E8F3ED] hover:text-[#17211C] transition-colors duration-200"
                  >
                    预览
                  </button>
                  {post.status === 'pending' && (
                    <>
                      <button className="px-3 py-2 rounded-xl bg-[#2F7D5A] text-white text-xs font-medium hover:bg-[#256b4c] transition-colors duration-200 shadow-sm">
                        通过
                      </button>
                      <button className="px-3 py-2 rounded-xl bg-white text-[#66736C] text-xs font-medium border border-[#E8F3ED] hover:border-red-300 hover:text-red-500 transition-colors duration-200">
                        拒绝
                      </button>
                    </>
                  )}
                  {post.status !== 'pending' && (
                    <button className="px-3 py-2 rounded-xl bg-[#F7F8F5] text-[#66736C] text-xs font-medium hover:bg-[#E8F3ED] transition-colors duration-200">
                      撤销
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Preview Modal */}
      {previewPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 overflow-hidden animate-in">
            {/* Modal Header */}
            <div className="p-6 border-b border-[#E8F3ED]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#E8F3ED] flex items-center justify-center text-[#2F7D5A] font-bold text-sm">
                    {previewPost.avatar}
                  </div>
                  <div>
                    <p className="text-[#17211C] font-medium text-sm">{previewPost.author}</p>
                    <p className="text-[#66736C] text-xs">{previewPost.time}</p>
                  </div>
                </div>
                <button
                  onClick={() => setPreviewPost(null)}
                  className="w-8 h-8 rounded-lg hover:bg-[#F7F8F5] flex items-center justify-center text-[#66736C] transition-colors duration-200"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              <div className="flex items-center gap-2 mb-3">
                <span className={`text-xs px-2 py-0.5 rounded-full border ${categoryColors[previewPost.category]}`}>
                  {categoryLabels[previewPost.category]}
                </span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    previewPost.status === 'pending'
                      ? 'bg-amber-100 text-amber-700'
                      : previewPost.status === 'approved'
                      ? 'bg-[#E8F3ED] text-[#2F7D5A]'
                      : 'bg-red-100 text-red-600'
                  }`}
                >
                  {previewPost.status === 'pending' ? '待审核' : previewPost.status === 'approved' ? '已通过' : '已拒绝'}
                </span>
              </div>
              <h3 className="text-[#17211C] font-semibold text-lg mb-3">{previewPost.title}</h3>
              <p className="text-[#66736C] text-sm leading-relaxed">{previewPost.content}</p>

              {previewPost.images > 0 && (
                <div className="mt-4 p-4 rounded-xl bg-[#F7F8F5] flex items-center gap-2">
                  <span className="text-lg">🖼</span>
                  <span className="text-[#66736C] text-sm">包含 {previewPost.images} 张图片</span>
                </div>
              )}

              {previewPost.reports > 0 && (
                <div className="mt-3 p-4 rounded-xl bg-red-50 border border-red-100 flex items-center gap-2">
                  <span className="text-lg">⚠️</span>
                  <span className="text-red-600 text-sm">该帖子收到 {previewPost.reports} 条举报</span>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-[#E8F3ED] flex gap-3 justify-end">
              {previewPost.status === 'pending' && (
                <>
                  <button
                    onClick={() => setPreviewPost(null)}
                    className="px-5 py-2.5 rounded-xl bg-white text-[#66736C] text-sm font-medium border border-[#E8F3ED] hover:border-red-300 hover:text-red-500 transition-colors duration-200"
                  >
                    拒绝
                  </button>
                  <button
                    onClick={() => setPreviewPost(null)}
                    className="px-5 py-2.5 rounded-xl bg-[#2F7D5A] text-white text-sm font-medium hover:bg-[#256b4c] transition-colors duration-200 shadow-sm"
                  >
                    通过审核
                  </button>
                </>
              )}
              {previewPost.status !== 'pending' && (
                <button
                  onClick={() => setPreviewPost(null)}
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
