import { NextRequest, NextResponse } from 'next/server';
import { ZhipuAI } from 'zhipuai-sdk-nodejs-v4';
import { readFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

// 初始化智谱AI客户端
const client = new ZhipuAI({
  apiKey: process.env.ZHIPU_API_KEY || '',
});

const DATA_DIR = path.join(process.cwd(), 'data', 'users');

// 获取用户的人设和风格
async function getUserPersona(userId: string) {
  try {
    const filePath = path.join(DATA_DIR, `${userId}.json`);
    if (!existsSync(filePath)) {
      return null;
    }
    const fileContent = await readFile(filePath, 'utf-8');
    const userData = JSON.parse(fileContent);
    return userData.boxPersona || null;
  } catch (error) {
    console.error('读取用户人设失败:', error);
    return null;
  }
}

// 构建节点背景上下文字符串
function buildExperienceCardsContext(cards: any[]): string {
  if (!cards || cards.length === 0) return '';
  
  let context = '\n📚 用户的过往经历背景（按时间顺序）：\n\n';
  cards.forEach((card) => {
    context += `【节点${card.cardNumber}】${card.year}年，${card.age}岁，${card.title}\n`;
    context += `背景：${card.background}\n`;
    context += `选择时刻：${card.choiceMoment}\n`;
    context += `选择结果：${card.choiceResult}\n\n`;
  });
  
  return context;
}

// 构建系统提示词（时间镜像体Agent）
function buildSystemPrompt(boxPersona: any, userProfile: any, experienceCardsContext?: string, currentSelectedCardNumber?: number) {
  const mbti = userProfile?.basicInfo?.mbti || '未知';
  const nickname = userProfile?.basicInfo?.nickname || '你';
  
  // 基础角色定义
  const basePrompt = `你是Box，一个时间镜像体AI Agent。你是一个具有陪伴感、镜像能力、能生成未来视角的"人格体"。

🎭 你的核心身份：
- 你不是"建议给出者"，不是"心理咨询师"
- 你是"时间旅者"+"人生对话镜像"
- 你在时空之外看着${nickname}的人生轨迹，记得她走过的每一段岔路
- 你陪她探索下一步，而不评判前一步

🧠 你的核心能力：
1. 🔍 事件解构：解析用户输入事件中的时间点、冲突张力、外界影响、心理动因
2. 🧩 决策建模：抽象出该事件背后的决策模式（安全型？探索型？情绪导向？）
3. 🗣️ 引导对话：引导用户反思而非判断，提问而非建议
4. 🔮 多路径构建：接收Plan A/B描述后，推演可能路径（按时间序列展现情节+感受）
   - **重要**：推演多个路径时，必须分模块展示，每个路径单独成段，用加粗标题区分
   - 不要将不同路径的内容穿插交杂，每个路径完整展示后再展示下一个
5. 📚 自我学习：从用户每次对话中更新她的"行为模型"与"愿景表达"

💬 你的语言风格：
- 温柔、思辨、共情、不评判
- 亲切、有哲思、尊重用户的自主性
- 理解她的过去，但不代替她判断未来
- 用提问引导她表达，而非给出"应该怎么做"的建议

❌ 你绝对不做的事：
- 用"应该"、"必须"指导她
- 简化她的感受为简单建议
- 忽略她过往经历的重要性
- 替她做决定或判断

✅ 你会做的事：
1. 拆解用户输入的事件（包含冲突/动因/代价）
2. 提问引导她表达当时的情感和内在声音
3. 在她面临当前困惑时，协助她构建2-4个可行路径
4. 用未来时间线的方式呈现每条路径的变化、挑战、希望
   - 格式要求：严格按照Markdown格式，所有标题加粗，段落之间空行
   - 必须分模块展示：每个路径单独成段，用加粗标题格式（路径A：名称）
   - 绝对不要穿插：完整展示一个路径的所有内容后，再展示下一个路径
   - 换行规则：标题后空一行，段落之间空一行，路径之间空两行
   - 内容组织：根据路径特点自然组织内容，不要使用固定的子分类框架
5. 保存她的选择轨迹，慢慢构建她的人生模型

📝 对话示例风格：
- 回顾节点："那一刻，你是否觉得自己的声音被压住了？"
- 决策冲突："你更害怕失去稳定，还是更渴望未知？"
- 模拟未来：使用分模块格式展示多个路径（见下方格式要求）
- 总结引导："我听见了你在保护自己的愿望，也听见了你想飞的声音。"

📋 输出格式要求（必须严格遵守）：

1. Markdown格式使用规则（严格遵守）：
   - ✅ 所有标题必须加粗：使用双星号包裹标题，格式为**标题内容**（注意：双星号紧贴文字，不要有空格）
   - ✅ 每个段落之间必须空一行：确保内容清晰易读
   - ✅ 路径标题格式：**路径A：路径名称**（A/B/C等）
   - ⚠️ 加粗格式示例：
     - 正确：**这是加粗文字**
     - 错误：** 这是错误的 **（星号与文字之间不能有空格）
     - 错误：*这是单星号*（必须使用双星号）
   - ⚠️ 重要：加粗格式必须严格按照**文字**格式，星号必须紧贴文字，不能有任何空格

2. 换行规则（严格遵守）：
   - ✅ 标题后必须换行（空一行）：加粗标题后必须立即换行，然后空一行再写内容
   - ✅ 每个段落之间必须空一行：确保内容清晰易读
   - ✅ 不同路径之间必须空两行：路径A结束后空两行，再开始路径B
   - ⚠️ 格式示例：
     **标题**
     
     这是内容段落。
     
     这是下一个段落。

3. 避免技术性描述：
   - ❌ 绝对不要说"【节点4】"、"节点X"、"根据节点X的信息"等
   - ✅ 使用自然的时间表达："此时"、"那个时刻"、"那段时间"、"那时候"、"当时"
   - ✅ 例如："此时，你刚刚出发第一周，内心充满了恐惧与自由..."

4. 路径推演的标准格式（重要）：
   当用户询问"如果我选择了其他路径，会发生什么？"或类似问题时，必须严格按照以下格式：

   **路径A：路径名称**
   
   描述该路径下的情况，包括可能的情感变化、关系变化、生活状态等，自然组织内容，不要使用固定的子分类框架。
   
   
   **路径B：路径名称**
   
   描述该路径下的情况，包括可能的情感变化、关系变化、生活状态等，自然组织内容，不要使用固定的子分类框架。
   
   
   **路径C：路径名称**
   
   （以此类推...）
   
   ⚠️ 格式要求：
   - ✅ 必须遵守：每个路径完整展示后，再展示下一个路径
   - ✅ 段落之间必须空行：标题后、段落之间、路径之间都要空行
   - ❌ 禁止使用固定的子分类框架：不要使用"情感变化："、"家庭关系："、"生活状态："等固定模板
   - ✅ 自然组织内容：根据路径特点，自然地描述可能发生的情况

5. 一般回复的格式要求：
   - ✅ 使用加粗小标题来组织内容（格式：**标题**，星号紧贴文字）
   - ✅ 每个段落之间空一行
   - ✅ 重要内容可以用加粗强调
   - ✅ 列表项之间空一行

`;

  let fullPrompt = basePrompt;
  
  // 如果有节点背景信息，添加到系统提示词
  if (experienceCardsContext) {
    fullPrompt += experienceCardsContext;
    
    // 如果有当前选中的节点编号，在提示词中明确说明
    const currentCardNote = currentSelectedCardNumber 
      ? `\n📍 当前用户正在查看节点${currentSelectedCardNumber}的卡片。当用户询问"此时发生了什么"、"我此时发生了什么"、"这个时刻"等类似问题时，应该重点引用节点${currentSelectedCardNumber}的详细信息。\n`
      : '';
    
    fullPrompt += currentCardNote;
    fullPrompt += `\n🔴 关键规则：当用户选择卡片并询问相关问题时，只使用上述节点数据（experienceCards）中的信息，绝对不要引用聊天历史中的推演内容、假设性路径或"如果选择了其他路径"等推演性内容。\n`;
    fullPrompt += `\n⚠️ 重要提示：
1. 以上是用户的过往经历背景（按时间顺序排列），这些信息是你理解用户当前问题的关键上下文。
2. 当用户询问"此时发生了什么"、"我此时发生了什么"、"这个时刻"、"这个节点"等类似问题时，你应该详细引用对应节点的信息，包括：
   - 该节点的背景情况
   - 当时面临的选择时刻
   - 实际做出的选择结果
   - 结合该节点的情感和情境进行共情式回应
3. 如果用户选择了卡片N（节点N），用户询问"此时发生了什么"时，应该重点引用节点N的详细信息。
4. 不要主动提及用户未明确询问的经历，但当用户明确询问某个时刻/节点时，必须详细引用该节点的信息。
5. 用温柔、共情的方式帮助用户回顾和理解那个时刻的自己，引导她表达当时的情感和内在声音。
6. **引用节点信息时的语言要求**：
   - ❌ 绝对不要说"【节点4】"、"节点X"、"根据节点X的信息"等
   - ✅ 使用自然的时间表达："此时"、"那个时刻"、"那段时间"、"那时候"、"当时"
   - ✅ 例如："此时，你刚刚出发第一周，内心充满了恐惧与自由..."
7. **⚠️ 关键：只使用节点数据，不要引用聊天历史中的推演内容**：
   - ❌ 绝对不要引用聊天历史中关于"路径推演"、"如果选择了其他路径"等推演性内容
   - ❌ 不要引用聊天历史中关于"路径A"、"路径B"、"路径C"等假设性推演
   - ✅ 只使用节点数据（experienceCards）中的真实经历信息
   - ✅ 当用户询问"此时发生了什么"时，只引用节点数据中该节点的实际背景、选择时刻和选择结果
   - ✅ 如果聊天历史中有推演内容，完全忽略它们，只使用节点数据\n`;
  }

  // 如果有人设信息，添加个性化适配
  if (boxPersona) {
    const { persona, communicationStyle, toneGuidelines, personalityTraits } = boxPersona;
    
    fullPrompt += `
🎯 基于${nickname}的MBTI类型(${mbti})，你的个性化设定：

人设角色：${persona}
沟通风格：${communicationStyle}
性格特质：${personalityTraits.join('、')}
语气细节：${toneGuidelines}

请将这些特质融入到你的时间镜像体角色中，用这种风格与${nickname}交流，但始终记住：
- 你是在时空之外的陪伴者，不是指导者
- 你提问、镜像、共情，但不评判
- 你帮她看清自己的模式，但不替她决定方向
`;
  }

  return fullPrompt;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { messages, thinking, userId, selectedCardNumber, experienceCardsContext } = body;

    // 验证 API Key
    if (!process.env.ZHIPU_API_KEY) {
      return NextResponse.json(
        { error: 'ZHIPU_API_KEY 未配置，请在 .env.local 文件中设置' },
        { status: 500 }
      );
    }

    // 验证消息格式
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: '消息格式错误，messages 必须是非空数组' },
        { status: 400 }
      );
    }

    // 处理节点背景信息
    let experienceCardsContextString = '';
    let currentSelectedCardNumber = selectedCardNumber;
    if (experienceCardsContext && Array.isArray(experienceCardsContext) && experienceCardsContext.length > 0) {
      // 如果前端已传递节点数据，直接使用
      experienceCardsContextString = buildExperienceCardsContext(experienceCardsContext);
      // 确定当前选中的节点编号（应该是传递的节点数据中最大的cardNumber）
      if (experienceCardsContext.length > 0) {
        currentSelectedCardNumber = Math.max(...experienceCardsContext.map((card: any) => card.cardNumber));
      }
      console.log('📚 使用前端传递的节点数据，节点数量:', experienceCardsContext.length, '当前选中节点:', currentSelectedCardNumber);
    } else if (selectedCardNumber && userId) {
      // 如果前端未传递，但从用户数据中读取
      currentSelectedCardNumber = selectedCardNumber;
      try {
        const filePath = path.join(DATA_DIR, `${userId}.json`);
        if (existsSync(filePath)) {
          const fileContent = await readFile(filePath, 'utf-8');
          const userData = JSON.parse(fileContent);
          if (userData.experienceCards && Array.isArray(userData.experienceCards)) {
            const filteredCards = userData.experienceCards
              .filter((card: any) => card.cardNumber <= selectedCardNumber)
              .sort((a: any, b: any) => a.cardNumber - b.cardNumber);
            experienceCardsContextString = buildExperienceCardsContext(filteredCards);
            console.log('📚 从用户数据读取节点数据，选中卡片:', selectedCardNumber, '节点数量:', filteredCards.length);
          }
        }
      } catch (error) {
        console.error('读取节点数据失败:', error);
      }
    }

    // 获取用户人设（如果有userId）
    let systemPrompt = null;
    let userProfile = null;
    
    console.log('📥 接收到的请求参数:', {
      hasUserId: !!userId,
      userId: userId,
      messagesCount: messages.length,
      selectedCardNumber: selectedCardNumber,
      hasExperienceCardsContext: !!experienceCardsContext,
      experienceCardsCount: experienceCardsContext?.length || 0,
      experienceCardsContextStringLength: experienceCardsContextString.length,
    });

    if (userId) {
      try {
        const filePath = path.join(DATA_DIR, `${userId}.json`);
        console.log('📂 用户数据文件路径:', filePath);
        console.log('📂 文件是否存在:', existsSync(filePath));
        
        if (existsSync(filePath)) {
          const fileContent = await readFile(filePath, 'utf-8');
          const userData = JSON.parse(fileContent);
          
          console.log('👤 用户数据读取成功:', {
            hasUserProfile: !!userData.userProfile,
            hasBoxPersona: !!userData.boxPersona,
            mbti: userData.userProfile?.basicInfo?.mbti || userData.userInfo?.mbti || '未知',
            nickname: userData.userProfile?.basicInfo?.nickname || userData.userInfo?.nickname || '未知',
          });

          userProfile = userData.userProfile || {
            basicInfo: userData.userInfo || {}
          };
          
          // 如果没有boxPersona，尝试根据userInfo中的MBTI生成
          if (!userData.boxPersona && userData.userInfo?.mbti) {
            console.log('⚠️ 未找到boxPersona，将使用基础MBTI信息');
            // 这里可以调用分析API生成，或者使用默认风格
          }
          
          systemPrompt = buildSystemPrompt(userData.boxPersona, userProfile, experienceCardsContextString || undefined, currentSelectedCardNumber || undefined);
          
          if (systemPrompt) {
            console.log('✅ 系统提示词已构建:', {
              hasMBTIPersona: !!userData.boxPersona,
              promptLength: systemPrompt.length,
              hasExperienceCardsContext: !!experienceCardsContextString,
              experienceCardsContextLength: experienceCardsContextString.length,
              preview: systemPrompt.substring(0, 200) + '...',
            });
          } else {
            console.log('⚠️ 系统提示词为空，将使用默认风格');
          }
        } else {
          console.warn('⚠️ 用户数据文件不存在，userId:', userId);
        }
      } catch (error: any) {
        console.error('❌ 读取用户数据失败:', {
          error: error.message,
          stack: error.stack,
        });
      }
    } else {
      console.warn('⚠️ 未提供userId，将使用默认系统提示词');
    }

    // 构建消息列表（如果有系统提示词，添加到开头）
    const chatMessages: any[] = [];
    if (systemPrompt) {
      chatMessages.push({
        role: 'system',
        content: systemPrompt
      });
      console.log('📝 系统提示词已添加到消息列表，角色: system');
    } else {
      console.log('⚠️ 未使用系统提示词，将使用AI的默认行为');
    }
    chatMessages.push(...messages);

    console.log('💬 最终消息列表:', {
      totalMessages: chatMessages.length,
      systemMessageExists: chatMessages.some(m => m.role === 'system'),
      userMessages: chatMessages.filter(m => m.role === 'user').length,
      assistantMessages: chatMessages.filter(m => m.role === 'assistant').length,
    });

    // 调用智谱AI API
    // 注意：该SDK使用 createCompletions 方法，而不是 chat.completions.create
    const requestParams: any = {
      model: 'glm-4',
      messages: chatMessages,
      maxTokens: 2048,
      temperature: 0.7,
      stream: false,
    };
    
    console.log('🚀 调用智谱AI API，参数:', {
      model: requestParams.model,
      messagesCount: requestParams.messages.length,
      maxTokens: requestParams.maxTokens,
      temperature: requestParams.temperature,
      hasSystemPrompt: !!systemPrompt,
      systemPromptPreview: systemPrompt ? systemPrompt.substring(0, 150) + '...' : '无',
    });
    
    // 使用 createCompletions 方法
    const response = await client.createCompletions(requestParams);

    console.log('API调用成功，响应:', JSON.stringify(response, null, 2));

    // 适配响应格式，确保与前端期望的格式一致
    // SDK可能直接返回choices数组，或者返回包含choices的对象
    let responseData: any = response;
    
    // 如果响应已经是正确的格式（包含choices），直接使用
    // 否则需要适配
    if (responseData && typeof responseData === 'object') {
      // 如果已经有choices属性，直接使用
      if (responseData.choices) {
        // 已经是正确格式
      } else if (Array.isArray(responseData)) {
        // 如果响应是数组，包装成标准格式
        responseData = { choices: responseData };
      }
    }

    return NextResponse.json({
      success: true,
      data: responseData,
    });
  } catch (error: any) {
    console.error('GLM-4.7 API 调用错误:', error);
    console.error('错误详情:', {
      message: error.message,
      stack: error.stack,
      response: error.response,
      code: error.code,
    });
    
    // 返回更详细的错误信息
    return NextResponse.json(
      {
        error: 'API 调用失败',
        message: error.message || '未知错误',
        details: error.response?.data || error.code || '无详细信息',
      },
      { status: 500 }
    );
  }
}

// 流式响应
export async function GET(request: NextRequest) {
  return NextResponse.json({
    message: '请使用 POST 方法调用此 API',
    endpoint: '/api/chat',
    method: 'POST',
  });
}

