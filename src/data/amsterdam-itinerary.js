// Amsterdam local time. Activity times are planning windows; booked status is preserved.
// Transport: 9292 checked for 2026-09-26; shuttle timetable linked by ibis (July 2026 file).
// Sources: https://9292.nl/en/ ; https://www.ibisschipholamsterdamairport.com/the-hotel/airport-shuttle-park-sleep-and-fly-parking/
// Begijnhof: https://begijnhofkapelamsterdam.nl/begijnhofkapel/toegang-entrance-begijnhof-en-begijnhofkapel/
// Van Gogh: two issued e-tickets reviewed 2026-09-17; names, ticket numbers and codes stay private.
// Entry window: https://tickets.vangoghmuseum.com/en/vincentopvrijdag/tickets (checked 2026-09-17).
// The printed 19:00-22:00 window conflicts with the ticket notes; preserve that warning below.
export const amsterdamStay = {
  "id": "netherlands-stay",
  "startsOn": "2026-09-25",
  "endsOn": "2026-09-27",
  "title": "ibis Schiphol Amsterdam Airport（红色 ibis）",
  "navigation": "ibis Schiphol Amsterdam Airport, Schipholweg 181, 1171 PK Badhoevedorp, Netherlands",
  "checkIn": "09.25 15:00 后",
  "checkOut": "09.27 12:00 前",
  "reservation": "Booking.com → 预订",
  "note": "Superior Double Room（高级双人房），1 间。\n已付款。"
};

export const amsterdamDays = {
  "2026-09-25": [
    {
      "id": "sep25-arrival",
      "type": "交通",
      "title": "Schiphol 抵达、取行李与寄存",
      "startsAt": "07:40",
      "detail": "落地后先去 ibis 寄存行李。",
      "endsAt": "10:00",
      "navigation": "ibis Schiphol Amsterdam Airport, Schipholweg 181, 1171 PK Badhoevedorp, Netherlands"
    },
    {
      "id": "sep25-coffee",
      "type": "行程",
      "title": "九街附近咖啡",
      "startsAt": "11:00",
      "detail": "乘 397 路到 Elandsgracht，再步行到九街。",
      "endsAt": "11:30",
      "navigation": "De 9 Straatjes, Amsterdam"
    },
    {
      "id": "sep25-nine-streets",
      "type": "行程",
      "title": "九街散步、逛店与午餐",
      "startsAt": "11:30",
      "detail": "沿 Berenstraat 和 Wolvenstraat 逛店。",
      "endsAt": "13:00",
      "navigation": "Berenstraat, Amsterdam"
    },
    {
      "id": "sep25-begijnhof",
      "type": "行程",
      "title": "Begijnhof 贝居安会院",
      "startsAt": "13:15",
      "endsAt": "13:45",
      "detail": "从 Gedempte Begijnensloot 入口进入。",
      "navigation": "Gedempte Begijnensloot, Amsterdam"
    },
    {
      "id": "sep25-flower-market",
      "type": "行程",
      "title": "Bloemenmarkt 花市",
      "startsAt": "13:55",
      "endsAt": "14:20",
      "detail": "",
      "navigation": "Bloemenmarkt, Singel, Amsterdam"
    },
    {
      "id": "sep25-amsterdam-stay",
      "type": "住宿",
      "title": "ibis 入住与午休",
      "startsAt": "15:30",
      "detail": "在 Leidseplein 乘 397 路回酒店。",
      "endsAt": "17:15",
      "navigation": "ibis Schiphol Amsterdam Airport, Schipholweg 181, 1171 PK Badhoevedorp, Netherlands",
      "reservationStatus": "已预定",
      "reservation": {
        "reference": "在 Booking.com 查看，邮箱为 2*********@qq.com",
        "time": "09.25 15:00 后 — 09.27 12:00 前",
        "instruction": "Superior Double Room（高级双人房），1 间。\n已付款。"
      },
      "bookingAccess": {
        "url": "https://www.booking.com/myreservations.html",
        "credentials": [
          {
            "label": "订单联系邮箱",
            "value": "2*********@qq.com"
          }
        ]
      }
    },
    {
      "id": "sep25-dinner",
      "type": "用餐",
      "title": "博物馆区晚餐",
      "startsAt": "18:00",
      "detail": "19:15 到梵高博物馆主入口。",
      "endsAt": "19:15",
      "navigation": "Museumplein, Amsterdam"
    },
    {
      "id": "sep25-van-gogh",
      "type": "行程",
      "title": "梵高博物馆 · Vincent on Friday",
      "startsAt": "19:30",
      "detail": "票面与须知时间不同，出发前确认入场时段。",
      "endsAt": "23:00",
      "navigation": "Van Gogh Museum, Museumplein 6, 1071 DJ Amsterdam, Netherlands",
      "reservationStatus": "已预定",
      "paymentStatus": "已付款",
      "reservation": {
        "reference": "在已保存的电子票 PDF 查看",
        "time": "2026.09.25（周五，阿姆斯特丹当地时间）\n行程暂按 19:30–23:00；官网及票券须知：19:30–22:30 可入场，票券须知注明 23:00 结束。\n注意：票面另写 19:00–22:00，与须知不一致，出发前请向馆方确认。",
        "instruction": "PDF 共 2 页，每页 1 张成人票；购票日期 2026.09.16。\n2 张成人票，EUR 11／张，合计 EUR 22。直接前往博物馆主入口（Museumplein 6），分别出示两页电子票扫码入场。\n提前在手机离线保存原票，勿折损或涂改二维码；仅限票载日期使用，不可退款。\n馆方咨询电话：+31 20 570 5200。"
      }
    },
    {
      "id": "sep25-night-bus",
      "type": "住宿",
      "title": "阿姆斯特丹住宿",
      "startsAt": "夜间",
      "detail": "23:13 在 Museumplein 乘 397 路回酒店。",
      "navigation": "ibis Schiphol Amsterdam Airport, Schipholweg 181, 1171 PK Badhoevedorp, Netherlands"
    }
  ],
  "2026-09-26": [
    {
      "id": "sep26-market",
      "type": "行程",
      "title": "Noordermarkt 农夫集市",
      "startsAt": "11:30",
      "detail": "397 路转 5 路，换乘仅留 2 分钟。",
      "endsAt": "12:30",
      "navigation": "Noordermarkt, Amsterdam"
    },
    {
      "id": "sep26-lunch",
      "type": "用餐",
      "title": "午餐",
      "startsAt": "12:30",
      "endsAt": "13:30",
      "detail": "",
      "navigation": "Noordermarkt, Amsterdam"
    },
    {
      "id": "sep26-jordaan",
      "type": "行程",
      "title": "运河散步 · Haarlemmerstraat 购物街",
      "startsAt": "13:30",
      "detail": "沿 Brouwersgracht 运河向中央站走。",
      "endsAt": "14:15",
      "navigation": "Brouwersgracht, Amsterdam"
    },
    {
      "id": "sep26-damrak",
      "type": "行程",
      "title": "Damrak 运河街景",
      "startsAt": "14:15",
      "endsAt": "15:00",
      "detail": "从中央站沿 Damrak 向南走。",
      "navigation": "Damrak, Amsterdam"
    },
    {
      "id": "sep26-dam",
      "type": "行程",
      "title": "Dam 广场",
      "startsAt": "15:00",
      "detail": "可在广场看王宫外观。",
      "endsAt": "16:00",
      "navigation": "Dam, Amsterdam"
    },
    {
      "id": "sep26-coffee-break",
      "type": "用餐",
      "title": "咖啡与休息",
      "startsAt": "16:00",
      "endsAt": "17:00",
      "detail": "17:00 前出发去中央站旁的码头。",
      "navigation": "Dam, Amsterdam"
    },
    {
      "id": "sep26-cruise",
      "type": "行程",
      "title": "Flagship 运河游船（中央站出发）",
      "startsAt": "17:30",
      "detail": "17:15 找橘色制服的工作人员，出示电子票。",
      "endsAt": "18:30",
      "navigation": "Prins Hendrikkade 33A, Amsterdam, Netherlands",
      "addressLabel": "集合码头",
      "reservationStatus": "已预定",
      "reservation": {
        "reference": "在淘宝订单查看，预订号为 ARY788197",
        "time": "09.26 17:30 — 约18:30（阿姆斯特丹当地时间；17:15 集合）",
        "instruction": "2 位成人；电子船票也存有 PDF。出示两位成人各自的电子凭证二维码。所选套餐为中央站出发，集合地址 Prins Hendrikkade 33A；票内另列的 Prinsengracht 地址与套餐不符，勿据此导航。"
      }
    },
    {
      "id": "sep26-dinner",
      "type": "用餐",
      "title": "老城晚餐",
      "startsAt": "18:30",
      "detail": "",
      "endsAt": "19:30"
    },
    {
      "id": "sep26-de-wallen",
      "type": "行程",
      "title": "Oude Kerk 老教堂 · De Wallen 红灯区",
      "startsAt": "19:30",
      "detail": "沿 Oudezijds 运河步行至中央站。",
      "endsAt": "20:25",
      "navigation": "Oude Kerk, Amsterdam"
    },
    {
      "id": "sep26-amsterdam-stay",
      "type": "住宿",
      "title": "阿姆斯特丹住宿",
      "startsAt": "约21:30",
      "detail": "中央站乘火车到 Schiphol，转 21:17 酒店巴士。",
      "navigation": "ibis Schiphol Amsterdam Airport, Schipholweg 181, 1171 PK Badhoevedorp, Netherlands",
      "reservationStatus": "已预定",
      "paymentStatus": "已付款",
      "reservation": {
        "reference": "在 Booking.com 查看，邮箱为 2*********@qq.com",
        "time": "09.25 15:00 后 — 09.27 12:00 前",
        "instruction": "Superior Double Room（高级双人房），1 间。\n已付款。"
      },
      "bookingAccess": {
        "url": "https://www.booking.com/myreservations.html",
        "credentials": [
          {
            "label": "订单联系邮箱",
            "value": "2*********@qq.com"
          }
        ]
      }
    }
  ]
};

export const amsterdamDepartureEvents = [
  {
    "id": "sep27-checkout",
    "type": "住宿",
    "title": "ibis 退房、寄存行李",
    "startsAt": "08:30",
    "detail": "下午回酒店取行李。",
    "endsAt": "08:45",
    "navigation": "ibis Schiphol Amsterdam Airport, Schipholweg 181, 1171 PK Badhoevedorp, Netherlands"
  },
  {
    "id": "sep27-rijksmuseum",
    "type": "行程",
    "title": "Rijksmuseum 国立博物馆",
    "startsAt": "10:00",
    "detail": "持电子票在 10:00–11:00 入场。",
    "endsAt": "12:30",
    "navigation": "Rijksmuseum, Museumstraat 1, Amsterdam",
    "reservationStatus": "已预定",
    "paymentStatus": "已付款",
    "reservation": {
      "reference": "在购票 Gmail 确认邮件查看，预订号为 27984897",
      "time": "09.27 10:00–11:00 入场",
      "instruction": "2 位成人，已付款 EUR 50。出示确认邮件内电子票；邮箱搜索 Rijksmuseum 或 27984897。"
    }
  },
  {
    "id": "sep27-hotel-luggage",
    "type": "用餐",
    "title": "午餐",
    "startsAt": "12:30",
    "detail": "13:09 在 Museumplein 乘 397 路回酒店取行李。",
    "endsAt": "13:00",
    "navigation": "Museumplein, Amsterdam"
  },
  {
    "id": "sep27-airport-taxi",
    "type": "交通",
    "title": "离开酒店，前往机场",
    "startsAt": "14:00",
    "detail": "提前候车，搭 14:00 的酒店接驳车。",
    "endsAt": "14:30",
    "navigation": "Schiphol Airport, Netherlands"
  }
];
