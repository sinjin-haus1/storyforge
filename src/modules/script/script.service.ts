import { Injectable } from '@nestjs/common';

export interface GeneratedScript {
  title: string;
  hook: string;
  intro: string;
  body: string;
  outro: string;
  fullScript: string;
  estimatedDuration: number; // seconds
  tags: string[];
}

export interface HookOption {
  text: string;
  type: string; // question, statement, cliffhanger, shock
}

@Injectable()
export class ScriptService {
  
  /**
   * Generate a faceless YouTube script from a story
   * In production, this would call an LLM API
   */
  async generateScript(story: {
    title: string;
    content: string;
    source: string;
    author?: string;
  }): Promise<GeneratedScript> {
    // Generate AI-powered script based on story
    // This is a placeholder - would integrate with OpenAI/MiniMax/etc
    
    const title = this.generateTitle(story.title);
    const hook = this.generateHook(story.title);
    const intro = this.generateIntro(story.title, story.author);
    const body = this.generateBody(story.content, story.title);
    const outro = this.generateOutro(story.title);
    
    const fullScript = `${intro}\n\n${body}\n\n${outro}`;
    const estimatedDuration = Math.ceil(fullScript.split(' ').length / 150 * 60); // ~150 wpm
    
    return {
      title,
      hook,
      intro,
      body,
      outro,
      fullScript,
      estimatedDuration,
      tags: this.generateTags(story.title, story.source),
    };
  }

  /**
   * Generate multiple hook options for Shorts
   */
  async generateHooks(storyTitle: string): Promise<HookOption[]> {
    return [
      {
        text: `What happened to ${storyTitle.split(' ').slice(0, 3).join(' ')} will shock you...`,
        type: 'cliffhanger',
      },
      {
        text: `Everyone is debating about ${storyTitle.split(' ').slice(0, 4).join(' ')}`,
        type: 'question',
      },
      {
        text: `This story changed everything I thought I knew about ${storyTitle.split(' ').slice(-2).join(' ')}`,
        type: 'statement',
      },
      {
        text: `POV: You just discovered ${storyTitle.split(' ').slice(0, 3).join(' ')}`,
        type: 'shock',
      },
    ];
  }

  private generateTitle(storyTitle: string): string {
    const templates = [
      `The Untold Story of ${storyTitle}`,
      `What Really Happened: ${storyTitle}`,
      `${storyTitle} - The Full Story`,
      `You Won't Believe What Happened With ${storyTitle}`,
      `The Truth About ${storyTitle}`,
    ];
    return templates[Math.floor(Math.random() * templates.length)];
  }

  private generateHook(storyTitle: string): string {
    return `What if everything you knew about ${storyTitle} was wrong? Stay tuned to find out...`;
  }

  private generateIntro(storyTitle: string, author?: string): string {
    const authorText = author ? ` (story by ${author})` : '';
    return `Today we're diving into ${storyTitle}${authorText}. This is one you won't want to miss.`;
  }

  private generateBody(content: string, title: string): string {
    // Extract key points from content and format for video
    if (content.length > 500) {
      return content.substring(0, 500) + '... [Full story would be expanded here]';
    }
    return content || `Here's the full story behind ${title}...`;
  }

  private generateOutro(storyTitle: string): string {
    return `So what do you think about ${storyTitle}? Let me know in the comments below. If you enjoyed this story, don't forget to like and subscribe for more content like this.`;
  }

  private generateTags(title: string, source: string): string[] {
    const tags = [source, 'story', 'faceless', 'youtube'];
    const words = title.split(' ').filter(w => w.length > 3);
    return [...tags, ...words.slice(0, 3)];
  }
}
