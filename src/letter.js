import { config, format, local } from './config.js'

export const letter = {
  greeting: {en:format('Dear {recipient},'), zh:format('亲爱的{recipientZh}，')},
  paragraphs: [
    {en:'Thank you for bringing a little sunshine to even the quietest days.', zh:'谢谢你，让平淡的日子也洒满阳光。'},
    {en:'I hope we keep finding new places to explore together.', zh:'愿我们继续携手，去探索更多未知的地方。'},
    {en:format('Happy {ordinal} anniversary!'), zh:format('{years}周年快乐！')}
  ],
  closing: {en:'With love,', zh:'爱你的，'},
  sender: config.sender,
  ...local.letter
}
