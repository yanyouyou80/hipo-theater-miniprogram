// pages/player/player.js
const app = getApp();

Page({
  data: {
    dramaId: '',
    dramaTitle: '',
    dramaCover: '',
    currentEpisode: 1,
    totalEpisodes: 60,
    episodeList: [],
    isPlaying: true,
    showControls: true,
    currentTime: '00:00',
    totalTime: '03:00',
    progressPercent: 0,
    playSpeed: 1.5,
    speedOptions: [0.75, 1.0, 1.5, 2.0],
    videoQuality: '720P',
    autoPlay: true,
    isLiked: false,
    isFavorited: false,
    likeCount: '1.2万',
    starCount: '4562',
    showEpisodeModal: false,
    showSettingsModal: false,
    controlTimer: null,
    videoSrc: '',
    videoContext: null,
    videoDuration: 180,
    isDragging: false,
    savedProgressTime: null,
    isSpeedBoosting: false,
    longPressTimer: null,
    touchStartY: 0
  },

  onLoad(options) {
    const { id, title, cover } = options;
    
    // 生成剧集列表
    const episodeList = [];
    for (let i = 1; i <= 60; i++) {
      episodeList.push(i);
    }
    
    // 检查是否已收藏
    const isFavorited = app.isFavorite(id);
    
    // 读取保存的播放进度
    const savedProgress = this.getSavedProgress(id);
    
    this.setData({
      dramaId: id,
      dramaTitle: decodeURIComponent(title || '短剧'),
      dramaCover: decodeURIComponent(cover || ''),
      episodeList: episodeList,
      isFavorited: isFavorited,
      progressPercent: savedProgress.percent || 0,
      currentTime: savedProgress.time || '00:00'
    });
    
    // 初始化视频
    this.initVideo();
    
    // 如果有保存的进度，跳转到该位置
    if (savedProgress.percent > 0 && savedProgress.time) {
      this.setData({ savedProgressTime: savedProgress.timeSeconds });
    }
    
    // 自动隐藏控制栏
    this.startControlTimer();
  },

  onReady() {
    // 创建视频上下文
    const videoContext = wx.createVideoContext('dramaVideo', this);
    this.setData({ videoContext });
    
    // 如果有保存的播放进度，跳转到该位置
    const { savedProgressTime } = this.data;
    if (savedProgressTime && savedProgressTime > 0) {
      setTimeout(() => {
        videoContext.seek(savedProgressTime);
      }, 500);
    }
  },

  onUnload() {
    if (this.data.controlTimer) {
      clearTimeout(this.data.controlTimer);
    }
    if (this.data.longPressTimer) {
      clearTimeout(this.data.longPressTimer);
    }
    if (this.data.videoContext) {
      this.data.videoContext.pause();
    }
  },
  
  // 触摸开始
  onTouchStart(e) {
    this.setData({ touchStartY: e.touches[0].clientY });
  },
  
  // 触摸移动
  onTouchMove(e) {
    // 可以检测下滑手势
  },
  
  // 触摸结束
  onTouchEnd(e) {
    // 长按结束后恢复速度
    if (this.data.isSpeedBoosting) {
      this.restoreOriginalSpeed();
    }
  },
  
  // 长按开始 - 2秒后激活2倍速
  onLongPressStart(e) {
    // 开始播放后一秒激活2倍速
    const timer = setTimeout(() => {
      this.activateSpeedBoost();
    }, 1000);
    
    this.setData({ longPressTimer: timer });
  },
  
  // 激活2倍速
  activateSpeedBoost() {
    const { videoContext, playSpeed } = this.data;
    
    // 保存原速度
    this.setData({ 
      isSpeedBoosting: true,
      originalSpeed: playSpeed
    });
    
    // 切换到2倍速
    if (videoContext) {
      videoContext.playbackRate(2.0);
    }
    this.setData({ playSpeed: 2.0 });
  },
  
  // 恢复原速度
  restoreOriginalSpeed() {
    const { videoContext, originalSpeed } = this.data;
    
    if (videoContext) {
      videoContext.playbackRate(originalSpeed || 1.0);
    }
    this.setData({ 
      playSpeed: originalSpeed || 1.0,
      isSpeedBoosting: false
    });
    
    // 清除计时器
    if (this.data.longPressTimer) {
      clearTimeout(this.data.longPressTimer);
      this.setData({ longPressTimer: null });
    }
  },

  // 初始化视频源
  initVideo() {
    // 示例视频源，实际使用时替换为真实视频地址
    const videoUrl = 'https://media.w3.org/2010/05/sintel/trailer.mp4';
    this.setData({ videoSrc: videoUrl });
  },

  // 控制栏计时器
  startControlTimer() {
    if (this.data.controlTimer) {
      clearTimeout(this.data.controlTimer);
    }
    
    const timer = setTimeout(() => {
      this.setData({ showControls: false });
    }, 3000);
    
    this.setData({ controlTimer: timer });
  },

  // 切换控制栏显示并暂停/播放
  toggleControls(e) {
    // 检查是否点击的是控制栏按钮，如果是则不切换播放状态
    if (e && e.currentTarget) {
      const className = e.currentTarget.className || '';
      if (className.includes('control') || className.includes('play') || 
          className.includes('bottom-controls') || className.includes('progress-bar')) {
        const newShowControls = !this.data.showControls;
        this.setData({ showControls: newShowControls });
        if (newShowControls) {
          this.startControlTimer();
        }
        return;
      }
    }
    
    // 点击其他区域，切换控制栏显示并切换播放状态
    const { isPlaying, videoContext, showControls } = this.data;
    
    if (videoContext) {
      if (isPlaying) {
        videoContext.pause();
      } else {
        videoContext.play();
      }
    }
    this.setData({ 
      isPlaying: !isPlaying,
      showControls: true
    });
    this.startControlTimer();
  },

  // 播放/暂停
  togglePlay() {
    const { isPlaying, videoContext } = this.data;
    if (videoContext) {
      if (isPlaying) {
        videoContext.pause();
      } else {
        videoContext.play();
      }
    }
    this.setData({ isPlaying: !isPlaying });
  },

  // 视频播放事件
  onVideoPlay() {
    this.setData({ isPlaying: true });
  },

  // 视频暂停事件
  onVideoPause() {
    this.setData({ isPlaying: false });
  },

  // 视频时间更新事件
  onVideoTimeUpdate(e) {
    const { currentTime, duration } = e.detail;
    const durationFixed = duration || this.data.videoDuration;
    
    // 更新进度
    const progressPercent = (currentTime / durationFixed) * 100;
    const currentTimeStr = this.formatTime(currentTime);
    const totalTimeStr = this.formatTime(durationFixed);
    
    this.setData({
      currentTime: currentTimeStr,
      totalTime: totalTimeStr,
      progressPercent: progressPercent,
      videoDuration: durationFixed
    });
    
    // 保存播放进度（每3秒保存一次）
    this.saveProgress(currentTime, durationFixed);
  },

  // 视频播放结束
  onVideoEnded() {
    if (this.data.autoPlay && this.data.currentEpisode < this.data.totalEpisodes) {
      this.nextEpisode();
    } else {
      this.setData({ isPlaying: false });
    }
  },

  // 视频加载错误
  onVideoError(e) {
    console.error('视频加载失败:', e);
    wx.showToast({
      title: '视频加载失败',
      icon: 'none'
    });
  },

  // 时间格式化
  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  },

  // 上一集
  prevEpisode() {
    if (this.data.currentEpisode > 1) {
      const newEpisode = this.data.currentEpisode - 1;
      const { videoContext } = this.data;
      this.setData({
        currentEpisode: newEpisode,
        progressPercent: 0,
        currentTime: '00:00'
      });
      
      // 让视频真正跳转到0秒
      if (videoContext) {
        videoContext.seek(0);
      }
      
      // 这里可以根据新剧集加载对应的视频地址
      // this.loadVideoForEpisode(newEpisode);
    } else {
      // 当前是第一集，弹出提示
      wx.showToast({
        title: '当前已是第一集哟',
        icon: 'none',
        duration: 2000
      });
    }
  },

  // 下一集
  nextEpisode() {
    if (this.data.currentEpisode < this.data.totalEpisodes) {
      const newEpisode = this.data.currentEpisode + 1;
      const { videoContext } = this.data;
      this.setData({
        currentEpisode: newEpisode,
        progressPercent: 0,
        currentTime: '00:00'
      });
      
      // 让视频真正跳转到0秒
      if (videoContext) {
        videoContext.seek(0);
      }
      
      // 这里可以根据新剧集加载对应的视频地址
      // this.loadVideoForEpisode(newEpisode);
    }
  },

  // 点赞
  toggleLike() {
    this.setData({ isLiked: !this.data.isLiked });
  },

  // 收藏
  toggleFavorite() {
    const drama = {
      id: this.data.dramaId,
      title: this.data.dramaTitle,
      cover: this.data.dramaCover
    };
    
    const isFavorited = app.toggleFavorite(drama);
    this.setData({ isFavorited: isFavorited });
  },

  // 分享
  share() {
    wx.showToast({
      title: '分享功能',
      icon: 'none'
    });
  },

  // 返回
  goBack() {
    wx.navigateBack();
  },

  // 显示选集
  showEpisodeSelector() {
    this.setData({ showEpisodeModal: true });
  },

  // 隐藏选集
  hideEpisodeSelector() {
    this.setData({ showEpisodeModal: false });
  },

  // 选择剧集
  selectEpisode(e) {
    const episode = e.currentTarget.dataset.episode;
    
    if (episode > 5) {
      // 付费剧集提示
      wx.showModal({
        title: '提示',
        content: '该集为付费内容，是否开通会员解锁全集？',
        confirmText: '开通会员',
        cancelText: '看广告',
        success: (res) => {
          if (res.confirm) {
            this.goToVip();
          } else {
            wx.showToast({
              title: '广告加载中...',
              icon: 'none'
            });
          }
        }
      });
      return;
    }
    
    const { videoContext } = this.data;
    this.setData({
      currentEpisode: episode,
      showEpisodeModal: false,
      progressPercent: 0,
      currentTime: '00:00'
    });
    
    // 让视频真正跳转到0秒
    if (videoContext) {
      videoContext.seek(0);
    }
  },

  // 显示设置
  showSettings() {
    this.setData({ showSettingsModal: true });
  },

  // 隐藏设置
  hideSettings() {
    this.setData({ showSettingsModal: false });
  },

  // 改变播放速度
  changeSpeed(e) {
    const speed = e.currentTarget.dataset.speed;
    const { videoContext } = this.data;
    if (videoContext) {
      videoContext.playbackRate(speed);
    }
    this.setData({ playSpeed: speed });
  },

  // 循环切换速度
  cycleSpeed() {
    const speeds = [0.75, 1.0, 1.5, 2.0];
    const currentIndex = speeds.indexOf(this.data.playSpeed);
    const nextIndex = (currentIndex + 1) % speeds.length;
    const newSpeed = speeds[nextIndex];
    
    const { videoContext } = this.data;
    if (videoContext) {
      videoContext.playbackRate(newSpeed);
    }
    this.setData({ playSpeed: newSpeed });
  },

  // 改变画质
  changeQuality(e) {
    const quality = e.currentTarget.dataset.quality;
    this.setData({ videoQuality: quality });
    // 这里可以根据画质加载不同分辨率的视频源
    // this.loadVideoByQuality(quality);
  },

  // 切换自动连播
  toggleAutoPlay() {
    this.setData({ autoPlay: !this.data.autoPlay });
  },

  // 跳转到VIP页
  goToVip() {
    this.setData({ showEpisodeModal: false });
    wx.navigateTo({
      url: '/pages/vip/vip'
    });
  },

  // 阻止事件冒泡
  stopPropagation() {
    // 空函数，用于阻止事件冒泡
  },

  // 点击进度条跳转
  onProgressTap(e) {
    const { videoContext, videoDuration } = this.data;
    if (!videoContext || !videoDuration) return;
    
    const touch = e.touches ? e.touches[0] : e.detail;
    const query = wx.createSelectorQuery();
    query.select('.progress-track').boundingClientRect((rect) => {
      if (!rect) return;
      const x = touch.clientX || touch.x || touch.detail.x;
      const percent = Math.max(0, Math.min(1, (x - rect.left) / rect.width));
      const targetTime = percent * videoDuration;
      videoContext.seek(targetTime);
    }).exec();
  },

  // 触摸开始
  onProgressTouchStart(e) {
    const { videoContext } = this.data;
    if (videoContext) {
      videoContext.pause();
    }
    this.setData({ isDragging: true });
  },

  // 触摸移动
  onProgressTouchMove(e) {
    if (!this.data.isDragging) return;
    
    const { videoDuration } = this.data;
    if (!videoDuration) return;
    
    const touch = e.touches[0];
    const query = wx.createSelectorQuery();
    query.select('.progress-track').boundingClientRect((rect) => {
      if (!rect) return;
      const percent = Math.max(0, Math.min(1, (touch.clientX - rect.left) / rect.width));
      const targetTime = percent * videoDuration;
      this.setData({
        progressPercent: percent * 100,
        currentTime: this.formatTime(targetTime)
      });
    }).exec();
  },

  // 触摸结束
  onProgressTouchEnd() {
    const { videoContext, videoDuration, progressPercent } = this.data;
    if (!videoContext || !videoDuration) return;
    
    const targetTime = (progressPercent / 100) * videoDuration;
    videoContext.seek(targetTime);
    
    if (this.data.isPlaying) {
      videoContext.play();
    }
    
    this.setData({ isDragging: false });
  },

  // 获取保存的播放进度
  getSavedProgress(dramaId) {
    try {
      const saved = wx.getStorageSync(`drama_progress_${dramaId}`);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('读取播放进度失败:', e);
    }
    return { percent: 0, time: '00:00', timeSeconds: 0 };
  },

  // 保存播放进度
  saveProgress(currentTime, duration) {
    const { dramaId, currentEpisode } = this.data;
    // 每3秒保存一次
    if (this.lastSaveTime && (Date.now() - this.lastSaveTime) < 3000) {
      return;
    }
    
    const percent = (currentTime / duration) * 100;
    const progress = {
      percent: percent,
      time: this.formatTime(currentTime),
      timeSeconds: currentTime,
      episode: currentEpisode,
      savedAt: Date.now()
    };
    
    try {
      wx.setStorageSync(`drama_progress_${dramaId}`, JSON.stringify(progress));
      this.lastSaveTime = Date.now();
    } catch (e) {
      console.error('保存播放进度失败:', e);
    }
  }
});
