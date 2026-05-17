import { DayPlan } from './types';

export const ITINERARY_DATA: DayPlan[] = [
  {
    date: "2024-05-18",
    title: "澀谷 → 原宿＆表參道",
    items: [
      {
        time: "10:30–11:10",
        activity: "モンベル 渋谷店",
        hours: "10:30–21:00",
        address: "〒150-0042 東京都渋谷区宇田川町11-5",
        notes: "大型店，有登山、露營、兒童用品、免稅服務。"
      },
      {
        time: "11:15–11:45",
        activity: "Oakley Store Shibuya",
        hours: "11:00–21:00",
        address: "東京都渋谷区道玄坂2-29-22 1F/2F",
        notes: "Oakley 全球旗艦店，有客製化實驗室。"
      },
      {
        time: "11:50–12:25",
        activity: "Onitsuka Tiger 渋谷1",
        hours: "11:00–20:00",
        address: "東京都渋谷区神南1-21-3",
        notes: "建議先看尺寸與款式，熱門店可能排隊。"
      },
      {
        time: "12:30–13:20",
        activity: "らーめん 鴨to葱 渋谷宮益坂店",
        hours: "10:00–翌 4:00",
        address: "東京都渋谷区渋谷2-19-15 103",
        notes: "卡片/電子支付不可用，請準備現金。"
      },
      {
        time: "13:50–15:00",
        activity: "@cosme TOKYO",
        hours: "11:00–21:00",
        address: "〒150-0001 東京都渋谷区神宮前1丁目14-27",
        notes: "美妝購物重點站，有 Tax-free。"
      },
      {
        time: "15:05–15:30",
        activity: "DE FRITES STAAN HARAJUKU",
        hours: "11:00–21:00",
        address: "〒150-0001 東京都渋谷区神宮前4丁目29-9",
        notes: "下午點心，炸薯條專賣。"
      },
      {
        time: "16:25–17:10",
        activity: "Afternoon Tea LOVE＆TABLE",
        hours: "10:00–19:00",
        address: "〒150-0001 東京都渋谷区神宮前4-3-2",
        notes: "不接受訂位，適合當休息點。"
      }
    ]
  },
  {
    date: "2024-05-19",
    title: "澀谷 挽肉とお米 → 新宿 LUMINE EST",
    items: [
      {
        time: "10:30–12:00",
        activity: "澀谷自由補逛",
        hours: "-",
        address: "澀谷站周邊",
        notes: "補買漏掉的物品或咖啡休息。"
      },
      {
        time: "13:30–14:45",
        activity: "挽肉とお米 渋谷店",
        hours: "11:00–15:00, 17:00–21:00",
        address: "〒150-0043 東京都渋谷区道玄坂2丁目28-1",
        notes: "已預約付款。請提早到店等候。"
      },
      {
        time: "16:00–20:00",
        activity: "LUMINE EST 新宿",
        hours: "11:00–22:00",
        address: "〒160-0022 東京都新宿区新宿3-38-1",
        notes: "包含 Sanrio now!!! (3F) 與 KBF。"
      }
    ]
  },
  {
    date: "2024-05-20",
    title: "神樂坂散步 → 回宇都宮",
    items: [
      {
        time: "10:45–11:10",
        activity: "赤城神社",
        hours: "拝觀自由",
        address: "東京都新宿区赤城元町1-10",
        notes: "隈研吾監修再建，適合拍照。"
      },
      {
        time: "11:15–11:35",
        activity: "POINT ET LIGNE 神楽坂店",
        hours: "11:00–19:00",
        address: "〒162-0825 東京都新宿区神楽坂6-45-2",
        notes: "適合買吐司與麵包外帶。"
      },
      {
        time: "11:40–12:00",
        activity: "Aux Merveilleux de Fred Tokyo",
        hours: "09:00–19:00",
        address: "107-2 Yaraicho, Shinjuku-ku",
        notes: "法式甜點店，有茶室。"
      },
      {
        time: "12:05–12:35",
        activity: "Pain des Philosophes",
        hours: "10:00–19:00",
        address: "東京都新宿区東五軒町1-8",
        notes: "天然酵母麵包熱門店。"
      }
    ]
  }
];

export const SHOPPING_CATEGORIES = ["Mont-bell", "Oakley", "超市", "彩妝", "LUMINE EST", "Other"];
