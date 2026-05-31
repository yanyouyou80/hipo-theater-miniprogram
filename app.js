App({
  onLaunch() {
    console.log('河马剧场启动');
    
    // 初始化本地存储
    this.initStorage();
  },
  
  onShow() {
    // 小程序显示时
  },
  
  onHide() {
    // 小程序隐藏时
  },
  
  // 初始化存储
  initStorage() {
    // 初始化观看历史
    if (!wx.getStorageSync('history')) {
      wx.setStorageSync('history', []);
    }
    
    // 初始化收藏列表
    if (!wx.getStorageSync('favorites')) {
      wx.setStorageSync('favorites', []);
    }
  },
  
  // 全局数据
  globalData: {
    userInfo: null,
    isVip: false,
    playSpeed: 1.0,
    videoQuality: '720P'
  },
  
  // 添加到历史记录
  addToHistory(drama, episode, progress) {
    let history = wx.getStorageSync('history') || [];
    
    // 移除已存在的同剧集记录
    history = history.filter(item => item.id !== drama.id);
    
    // 添加到开头
    history.unshift({
      ...drama,
      episode: episode,
      progress: progress,
      watchTime: Date.now()
    });
    
    // 最多保留100条记录
    if (history.length > 100) {
      history = history.slice(0, 100);
    }
    
    wx.setStorageSync('history', history);
  },
  
  // 收藏/取消收藏
  toggleFavorite(drama) {
    let favorites = wx.getStorageSync('favorites') || [];
    const index = favorites.findIndex(item => item.id === drama.id);
    
    if (index > -1) {
      favorites.splice(index, 1);
      wx.showToast({
        title: '已取消收藏',
        icon: 'none'
      });
    } else {
      favorites.unshift({
        ...drama,
        favoriteTime: Date.now()
      });
      wx.showToast({
        title: '收藏成功',
        icon: 'success'
      });
    }
    
    wx.setStorageSync('favorites', favorites);
    return index === -1;
  },
  
  // 检查是否已收藏
  isFavorite(dramaId) {
    const favorites = wx.getStorageSync('favorites') || [];
    return favorites.some(item => item.id === dramaId);
  }
})
