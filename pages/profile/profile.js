// pages/profile/profile.js
const app = getApp();

Page({
  data: {
    showList: true,
    favoriteList: []
  },

  onLoad() {
    this.loadFavorites();
  },

  onShow() {
    // 页面显示时刷新收藏列表
    this.loadFavorites();
  },

  // 加载收藏列表
  loadFavorites() {
    const favorites = wx.getStorageSync('favorites') || [];
    // 如果没有收藏，生成一些模拟数据
    if (favorites.length === 0) {
      const mockFavorites = [];
      for (let i = 1; i <= 5; i++) {
        mockFavorites.push({
          id: `fav_${i}`,
          title: `收藏短剧${i}`,
          cover: `https://picsum.photos/200/280?random=${i + 200}`
        });
      }
      this.setData({ favoriteList: mockFavorites });
    } else {
      this.setData({ favoriteList: favorites });
    }
  },

  // 跳转到VIP页
  goToVip() {
    wx.navigateTo({
      url: '/pages/vip/vip'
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
