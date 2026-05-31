// pages/index/index.js
const app = getApp();

Page({
  data: {
    categories: ['推荐', '甜宠', '逆袭', '古装', '穿越', '悬疑', '都市'],
    currentTab: 0,
    hotList: [],
    recommendList: [],
    isRefreshing: false,
    isLoading: false,
    noMore: false,
    page: 1,
    pageSize: 10
  },

  onLoad() {
    this.loadHotList();
    this.loadRecommendList();
  },

  onShow() {
    // 页面显示时
  },

  onPullDownRefresh() {
    this.onRefresh();
  },

  onReachBottom() {
    this.loadMore();
  },

  // 切换分类Tab
  switchTab(e) {
    const index = e.currentTarget.dataset.index;
    if (index === this.data.currentTab) return;
    
    this.setData({
      currentTab: index,
      recommendList: [],
      page: 1,
      noMore: false
    });
    
    this.loadRecommendList();
  },

  // 加载热门榜单
  loadHotList() {
    const hotDramas = [
      {
        id: 'hot_1',
        title: '凤归巢',
        cover: 'https://picsum.photos/224/320?random=1'
      },
      {
        id: 'hot_2',
        title: '重生之都市逆袭',
        cover: 'https://picsum.photos/224/320?random=2'
      },
      {
        id: 'hot_3',
        title: '替身新娘',
        cover: 'https://picsum.photos/224/320?random=3'
      }
    ];
    
    this.setData({ hotList: hotDramas });
  },

  // 加载推荐列表
  loadRecommendList() {
    if (this.data.isLoading) return;
    
    this.setData({ isLoading: true });
    
    // 模拟API请求
    setTimeout(() => {
      const mockData = this.generateMockData();
      
      this.setData({
        recommendList: this.data.page === 1 ? mockData : [...this.data.recommendList, ...mockData],
        isLoading: false,
        isRefreshing: false,
        noMore: mockData.length < this.data.pageSize
      });
      
      wx.stopPullDownRefresh();
    }, 500);
  },

  // 生成模拟数据
  generateMockData() {
    const dramas = [
      { title: '战神归来', desc: '五年隐忍，这一刻他终将夺回一切' },
      { title: '穿越之锦绣良缘', desc: '现代绣娘穿越古代，谱写锦绣篇章' },
      { title: '霸道总裁爱上我', desc: '甜宠·都市爱情故事' },
      { title: '重生之我是王妃', desc: '古装·逆袭大女主' },
      { title: '职场女王归来', desc: '职场·励志奋斗史' },
      { title: '悬疑探案录', desc: '悬疑·推理破案' }
    ];
    
    const startIndex = (this.data.page - 1) * this.data.pageSize;
    const result = [];
    
    for (let i = 0; i < this.data.pageSize; i++) {
      const drama = dramas[(startIndex + i) % dramas.length];
      result.push({
        id: `drama_${startIndex + i}_${Date.now()}`,
        title: drama.title,
        desc: drama.desc,
        cover: `https://picsum.photos/600/400?random=${startIndex + i + 10}`,
        likeCount: this.formatCount(Math.floor(Math.random() * 100000)),
        starCount: this.formatCount(Math.floor(Math.random() * 50000)),
        isVip: Math.random() > 0.5,
        totalEpisode: 60
      });
    }
    
    return result;
  },

  // 格式化数字
  formatCount(count) {
    if (count >= 10000) {
      return (count / 10000).toFixed(1) + '万';
    }
    return count.toString();
  },

  // 下拉刷新
  onRefresh() {
    this.setData({
      isRefreshing: true,
      page: 1,
      noMore: false
    });
    this.loadHotList();
    this.loadRecommendList();
  },

  // 上拉加载更多
  loadMore() {
    if (this.data.noMore || this.data.isLoading) return;
    
    this.setData({
      page: this.data.page + 1
    });
    this.loadRecommendList();
  },

  // 跳转到搜索页
  goToSearch() {
    wx.navigateTo({
      url: '/pages/category/category?search=1'
    });
  },

  // 跳转到播放页
  goToPlayer(e) {
    const drama = e.currentTarget.dataset.drama;
    
    // 添加到历史记录
    app.addToHistory(drama, 1, 0);
    
    wx.navigateTo({
      url: `/pages/player/player?id=${drama.id}&title=${encodeURIComponent(drama.title)}&cover=${encodeURIComponent(drama.cover)}`
    });
  }
});
