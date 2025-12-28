import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir, readFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

// 用户数据存储目录
const DATA_DIR = path.join(process.cwd(), 'data', 'users');

// 确保数据目录存在
async function ensureDataDir() {
  if (!existsSync(DATA_DIR)) {
    await mkdir(DATA_DIR, { recursive: true });
  }
}

// 初始化6个节点的默认数据
function getDefaultExperienceCards() {
  return [
    {
      cardNumber: 1,
      year: 1992,
      age: 23,
      title: "结婚",
      background: "父母重男轻女，成年后工资全部上交",
      choiceMoment: "父母安排相亲 vs 去南方打工",
      choiceResult: "在压力下与只见面两次的丈夫结婚，理由是'他条件合适'",
      timestamp: "1992-01-01"
    },
    {
      cardNumber: 2,
      year: 1994,
      age: 25,
      title: "生女",
      background: "女儿出生后成为全职妈妈，丈夫每月给生活费像'施舍'，要求记账、发票报销",
      choiceMoment: "日常忍耐 vs 果断离婚",
      choiceResult: "选择忍耐，因为'孩子不能没有完整的家'",
      timestamp: "1994-01-01"
    },
    {
      cardNumber: 3,
      year: 2020,
      age: 51,
      title: "决定出走",
      background: "疫情期间与丈夫24小时共处，矛盾彻底爆发。丈夫质问：'你什么时候走？这是我的房子。'",
      choiceMoment: "A. 继续忍耐，等女儿稳定再说\nB. 离婚，但无处可去\nC. 用攒的13000元买一辆二手Polo，自驾离开",
      choiceResult: "C，但在车上贴了'包邮区自驾游'，假装只是短期旅行",
      timestamp: "2020-09-23"
    },
    {
      cardNumber: 4,
      year: 2020,
      age: 51,
      title: "出发第一周",
      background: "出发第一周：恐惧与自由，不会用导航，跟着太阳方向开，睡在加油站，不敢告诉女儿真实情况",
      choiceMoment: "春节返回家庭VS继续自驾",
      choiceResult: "一个人在青旅吃泡面，发视频'这是我过得最自在的春节'",
      timestamp: "2020-09-30"
    },
    {
      cardNumber: 5,
      year: 2021,
      age: 52,
      title: "成为'苏阿姨'",
      background: "媒体视频意外爆火",
      choiceMoment: "A. 拒绝关注，保持纯粹的自驾\nB. 接受媒体采访，说出真相\nC. 商业变现，解决经济问题",
      choiceResult: "不想卖惨，但确实需要钱继续走下去，选择考虑现实的商业变现。",
      timestamp: "2021-03-01"
    },
    {
      cardNumber: 6,
      year: 2025,
      age: 56,
      title: "花16万离婚",
      background: "家人不理解，丈夫要求补偿才愿意离婚，家人劝她需要一个家作为退路",
      choiceMoment: "不离婚，婚姻名存实亡VS坚持离婚走人",
      choiceResult: "坚持离婚，把房车作为家",
      timestamp: "2025-01-01"
    }
  ];
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, userInfo, chatHistory, photoData } = body;

    // 验证必要数据
    if (!userId || !userInfo) {
      return NextResponse.json(
        { error: '用户ID和用户信息是必需的' },
        { status: 400 }
      );
    }

    await ensureDataDir();

    // 读取现有数据（如果存在）
    let existingData = null;
    const filePath = path.join(DATA_DIR, `${userId}.json`);
    
    if (existsSync(filePath)) {
      try {
        const existingContent = await readFile(filePath, 'utf-8');
        existingData = JSON.parse(existingContent);
      } catch (error) {
        console.warn('读取现有用户数据失败，将创建新数据:', error);
      }
    }

    // 初始化节点数据（如果不存在）
    let experienceCards = existingData?.experienceCards;
    if (!experienceCards || !Array.isArray(experienceCards) || experienceCards.length === 0) {
      experienceCards = getDefaultExperienceCards();
      console.log(`初始化节点数据: ${userId}，共${experienceCards.length}个节点`);
    }

    // 准备要保存的数据（合并现有数据，保留完整的聊天历史）
    const userData = {
      userId,
      userInfo: {
        ...(existingData?.userInfo || {}),
        ...userInfo,
        userId, // 确保userId始终存在
      },
      chatHistory: chatHistory || (existingData?.chatHistory || []),
      photoData: {
        ...(existingData?.photoData || {}),
        ...photoData,
      },
      experienceCards: experienceCards, // 节点数据
      lastUpdated: new Date().toISOString(),
      createdAt: existingData?.createdAt || userInfo.createdAt || new Date().toISOString(),
      // 保存统计信息
      stats: {
        totalMessages: (chatHistory || []).length,
        lastMessageTime: new Date().toISOString(),
        ...(existingData?.stats || {}),
      },
    };

    // 保存到文件（使用userId作为文件名）
    await writeFile(filePath, JSON.stringify(userData, null, 2), 'utf-8');

    console.log(`用户数据已保存: ${userId}`);

    return NextResponse.json({
      success: true,
      message: '用户数据保存成功',
      userId,
    });
  } catch (error: any) {
    console.error('保存用户数据错误:', error);
    return NextResponse.json(
      {
        error: '保存用户数据失败',
        message: error.message || '未知错误',
      },
      { status: 500 }
    );
  }
}
