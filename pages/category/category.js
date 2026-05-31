// pages/category/category.js
const app = getApp();

Page({
  data: {
    searchText: '',
    showSearch: false,
    showCategory: false,
    recentSearches: [],
    hotSearches: ['大唐诡事录', '至尊神豪', '我的总裁大人', '龙婿归来', '神医下山'],
    currentSort: 'hot',
    currentCategory: 0,
    categories: [
      { name: '推荐' },
      { name: '甜宠' },
      { name: '逆袭' },
      { name: '古装' },
      { name: '穿越' },
      { name: '悬疑' },
      { name: '都市' },
      { name: '家庭' },
      { name: '职场' },
      { name: '武侠' }
    ],
    dramaList: [],
    currentCategoryDramas: []
  },

  onLoad(options) {
    // 加载最近搜索
    const recentSearches = wx.getStorageSync('recentSearches') || [];
    this.setData({ recentSearches });

    // 检查是否从首页搜索跳转
    if (options.search === '1') {
      this.setData({ showSearch: true });
    }

    // 生成模拟数据
    this.generateMockData();
  },

  // 搜索输入
  onSearchInput(e) {
    const text = e.detail.value;
    this.setData({ 
      searchText: text,
      showSearch: true,
      showCategory: false
    });

    if (text) {
      // 这里可以调用搜索接口
      this.searchDramas(text);
    }
  },

  // 搜索短剧
  searchDramas(keyword) {
    // 模拟搜索结果
    const results = this.data.dramaList.filter(item => 
      item.title.includes(keyword)
    );
    // 如果没有结果，返回部分结果
    this.setData({ 
      dramaList: results.length > 0 ? results : this.data.dramaList.slice(0, 6)
    });
  },

  // 取消搜索
  cancelSearch() {
    this.setData({ 
      searchText: '',
      showSearch: false,
      showCategory: false
    });
  },

  // 搜索标签
  searchTag(e) {
    const text = e.currentTarget.dataset.text;
    this.setData({ 
      searchText: text,
      showSearch: true,
      showCategory: false
    });
    this.addToRecentSearches(text);
    this.searchDramas(text);
  },

  // 添加到最近搜索
  addToRecentSearches(text) {
    let recentSearches = this.data.recentSearches.filter(item => item !== text);
    recentSearches.unshift(text);
    // 最多保留10条
    if (recentSearches.length > 10) {
      recentSearches = recentSearches.slice(0, 10);
    }
    this.setData({ recentSearches });
    wx.setStorageSync('recentSearches', recentSearches);
  },

  // 清空最近搜索
  clearRecentSearches() {
    this.setData({ recentSearches: [] });
    wx.removeStorageSync('recentSearches');
  },

  // 选择分类
  selectCategory(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({ 
      currentCategory: index,
      showSearch: false,
      showCategory: true
    });
    // 筛选分类数据
    const categoryName = this.data.categories[index].name;
    const filtered = this.data.dramaList.filter(item => 
      item.category === categoryName || categoryName === '推荐'
    );
    this.setData({ currentCategoryDramas: filtered.length > 0 ? filtered : this.data.dramaList.slice(0, 6) });
  },

  // 切换排序
  changeSort(e) {
    const sort = e.currentTarget.dataset.sort;
    this.setData({ currentSort: sort });
    // 这里可以重新排序数据
  },

  // 生成模拟数据
  generateMockData() {
    const categories = ['甜宠', '逆袭', '古装', '穿越', '悬疑', '都市', '家庭', '职场', '武侠'];
    const dramas = [];

    for (let i = 1; i <= 20; i++) {
      dramas.push({
        id: `drama_${i}`,
        title: `短剧标题${i}`,
        cover: `https://picsum.photos/300/400?random=${i + 100}`,
        category: categories[(i - 1) % categories.length],
        episodeInfo: i % 3 === 0 ? '更新至52集' : `全${30 + i}集`,
        rating: (Math.random() * 2 + 7).toFixed(1),
        isVip: i % 3 === 0
      });
    }

    this.setData({ 
      dramaList: dramas,
      currentCategoryDramas: dramas.slice(0, 6)
    });
  },

  // 跳转到播放页
  goToPlayer(e) {
    const drama = e.currentTarget.dataset.drama;
    
    // 添加到最近搜索
    if (this.data.searchText) {
      this.addToRecentSearches(this.data.searchText);
    }
    
    // 添加到历史记录
    app.addToHistory(drama, 1, 0);
    
    wx.navigateTo({
      url: `/pages/player/player?id=${drama.id}&title=${encodeURIComponent(drama.title)}&cover=${encodeURIComponent(drama.cover)}`
    });
  }
});
