// pages/vip/vip.js
Page({
  data: {
    selectedPackage: 1 // 默认选中包年套餐
  },

  onLoad() {
    // 可以在这里加载会员套餐信息
  },

  // 选择套餐
  selectPackage(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({ selectedPackage: index });
  },

  // 开通会员
  openVip() {
    wx.showLoading({ title: '处理中...' });
    
    // 模拟支付流程
    setTimeout(() => {
      wx.hideLoading();
      wx.showToast({
        title: '开通成功！',
        icon: 'success',
        duration: 2000
      });
      
      // 可以在这里更新用户会员状态
      const app = getApp();
      app.globalData.isVip = true;
      
      // 延迟返回
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }, 1000);
  },

  // 返回
  goBack() {
    wx.navigateBack();
  }
});
