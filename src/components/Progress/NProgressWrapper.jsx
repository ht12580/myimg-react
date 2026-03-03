import React, { useEffect } from 'react';
import nprogress from 'nprogress';
import 'nprogress/nprogress.css';

/**
 * NProgress加载进度条组件
 * 使用nprogress库提供页面加载进度指示
 */

nprogress.configure({
  easing: 'ease',
  speed: 500,
  showSpinner: false,
  trickleSpeed: 200,
  minimum: 0.3,
});

const NProgressWrapper = ({ children }) => {
  useEffect(() => {
    // 监听路由变化
    const handleRouteChangeStart = () => {
      nprogress.start();
    };

    const handleRouteChangeComplete = () => {
      nprogress.done();
    };

    // 监听页面加载
    window.addEventListener('load', handleRouteChangeComplete);
    
    // 监听路由变化（如果使用react-router）
    window.addEventListener('popstate', handleRouteChangeStart);

    return () => {
      window.removeEventListener('load', handleRouteChangeComplete);
      window.removeEventListener('popstate', handleRouteChangeStart);
      nprogress.done();
    };
  }, []);

  return <>{children}</>;
};

export default NProgressWrapper;