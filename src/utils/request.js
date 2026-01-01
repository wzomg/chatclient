import axios from 'axios'
import {Message} from 'element-ui'
import {isProduction} from './index'
import router from './../router'
import {getCookie, setCookie, removeCookie} from './token'
import {API_STATUS} from '@/const'

let instance = axios.create({
  timeout: 700000,
  baseURL: '/'
})

instance.interceptors.request.use(
  config => {
    const token = getCookie()
    if (token) {
      config.headers.Authorization = token
    }
    return config
  },
  err => {
    Promise.reject(err)
  }
)

// 成功：2000，失败（无数据）：2001，未登录：2002，服务端错误：2003
// 登录成功：1000，登录失败（账号或密码错误）：1001，验证码错误：1002
// 用户已被注册:1003,注册失败:1004,注册成功:1005,用户验证过期：1006
// 验证码过期：1007，非法登录（token无效，解析异常）：1009
instance.interceptors.response.use(
  response => {
    const code = response.data.code
    if (code === API_STATUS.LOGIN_SUCCESS) {
      setCookie(response.data.data.token)
    }
    switch (code) {
      case API_STATUS.NOT_LOGIN:
        Message({
          message: '请先登录',
          type: 'warning',
          duration: 3000
        })
        router.push('/login')
        break
      case API_STATUS.SERVER_ERROR:
        Message({
          message: '服务端错误，请稍后重试',
          type: 'error',
          duration: 3000
        })
        break
      case API_STATUS.USER_EXPIRED:
        Message({
          message: '登录过期',
          type: 'warning',
          duration: 3000
        })
        removeCookie()
        router.push('/login')
        break
      case API_STATUS.CAPTCHA_EXPIRED:
        Message({
          message: '验证码过期！',
          type: 'warning',
          duration: 3000
        })
        break
      case API_STATUS.ILLEGAL_TOKEN:
        Message({
          message: '非法登录，请注意规范！',
          type: 'error',
          duration: 3000
        })
        break
    }
    return response.data
  },
  error => {
    console.log('请求错误', error)
    Message({
      message: '网络超时！',
      type: 'error',
      duration: 3000
    })
    return Promise.reject({
      code: null,
      message: '网络超时！',
      error
    })
  }
)

export default instance
