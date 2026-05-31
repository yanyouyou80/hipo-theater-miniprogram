// pages/favorite/favorite.js
const app = getApp();

Page({
  data: {
    favoriteList: []
  },

  onLoad() {
    this.loadFavorites();
  },

  onShow() {
    this.loadFavorites();
  },

  loadFavorites() {
    const favorites = wx.getStorageSync('favorites') || [];
    
    // 如果没有收藏，生成一些示例数据
    if (favorites.length === 0) {
      const mockData = [];
      for (let i = 1; i <= 3; i++) {
        mockData.push({
          id: `drama_${i}`,
          title: `收藏短剧${i}`,
          cover: `https://picsum.photos/200/280?random=${i + 300}`
        });
      }
      this.setData({ favoriteList: mockData });
    } else {
      this.setData({ favoriteList: favorites });
    }
  },

  goToPlayer(e) {
    const drama = e.currentTarget.dataset.drama;
    wx.navigateTo({
      url: `/pages/player/player?id=${drama.id}&title=${encodeURIComponent(drama.title)}&cover=${encodeURIComponent(drama.cover)}`
    });
  },

  removeFavorite(e) {
    const id = e.currentTarget.dataset.id;
    let favorites = wx.getStorageSync('favorites') || [];
    favorites = favorites.filter(item => item.id !== id);
    wx.setStorageSync('favorites', favorites);
    
    wx.showToast({
      title: '已取消收藏',
      icon: 'success'
    });
    
    this.loadFavorites();
  }
});
