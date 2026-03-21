import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { VoiceoverPrep, VoiceoverPrepDocument } from './voiceover-prep.schema';

@Injectable()
export class VoiceoverPrepService implements OnModuleInit {
  constructor(
    @InjectModel(VoiceoverPrep.name)
    private voiceoverPrepModel: Model<VoiceoverPrepDocument>,
  ) {}

  async onModuleInit() {
    // Initialize if needed
  }

  /**
   * Prepare a script for voiceover
   */
  async prepareVoiceover(script: {
    scriptId: string;
    storyId: string;
    fullScript: string;
    voiceStyle?: string;
  }): Promise<VoiceoverPrepDocument> {
    // Clean text for voiceover
    const voiceoverText = this.cleanTextForVoiceover(script.fullScript);
    
    // Calculate estimated duration (average 150 words per minute)
    const wordCount = voiceoverText.split(/\s+/).length;
    const estimatedDuration = Math.ceil(wordCount / 150 * 60);
    
    // Identify pause markers
    const pauseMarkers = this.identifyPauseMarkers(voiceoverText);
    
    // Identify emphasis words
    const emphasisWords = this.identifyEmphasisWords(voiceoverText);
    
    // Generate SRT content
    const srtContent = this.generateSRT(voiceoverText, estimatedDuration);
    
    const voiceoverData = {
      scriptId: script.scriptId,
      storyId: script.storyId,
      fullScript: script.fullScript,
      voiceoverText,
      voiceStyle: script.voiceStyle || 'conversational',
      estimatedDuration,
      wordCount,
      pauseMarkers,
      emphasisWords,
      srtContent,
    };
    
    // Save to database
    const newVoiceover = new this.voiceoverPrepModel(voiceoverData);
    return newVoiceover.save();
  }

  /**
   * Clean text for voiceover - remove special characters, fix formatting
   */
  private cleanTextForVoiceover(text: string): string {
    let cleaned = text;
    
    // Replace URLs with "link in description"
    cleaned = cleaned.replace(/https?:\/\/[^\s]+/g, 'link in description');
    
    // Replace @mentions
    cleaned = cleaned.replace(/@\w+/g, '');
    
    // Replace hashtags with spoken version
    cleaned = cleaned.replace(/#(\w+)/g, 'hashtag $1');
    
    // Fix common abbreviations
    cleaned = cleaned.replace(/\bICU\b/g, 'I see you');
    cleaned = cleaned.replace(/\bIDK\b/g, 'I don\'t know');
    cleaned = cleaned.replace(/\bOMG\b/g, 'oh my god');
    cleaned = cleaned.replace(/\bTBH\b/g, 'to be honest');
    cleaned = cleaned.replace(/\bFYI\b/g, 'for your information');
    
    // Remove excessive punctuation
    cleaned = cleaned.replace(/!+/g, '!');
    cleaned = cleaned.replace(/\?+/g, '?');
    
    // Remove brackets content that shouldn't be spoken
    cleaned = cleaned.replace(/\[.*?\]/g, '');
    cleaned = cleaned.replace(/\(.*?\)/g, '');
    
    // Clean up whitespace
    cleaned = cleaned.replace(/\s+/g, ' ').trim();
    
    return cleaned;
  }

  /**
   * Identify where to add pauses in the voiceover
   */
  private identifyPauseMarkers(text: string): string[] {
    const markers: string[] = [];
    const sentences = text.split(/[.!?]+/);
    
    let charCount = 0;
    sentences.forEach((sentence, index) => {
      if (sentence.trim().length === 0) return;
      
      const sentenceLength = sentence.length;
      charCount += sentenceLength;
      
      // Add pause marker every ~500 characters
      if (charCount > 500) {
        markers.push(`Pause at character ${charCount}`);
        charCount = 0;
      }
      
      // Add pause after long sentences
      if (sentenceLength > 150) {
        markers.push(`Long pause after: "${sentence.substring(0, 30)}..."`);
      }
    });
    
    return markers;
  }

  /**
   * Identify words that should be emphasized
   */
  private identifyEmphasisWords(text: string): string[] {
    const emphasisWords: string[] = [];
    const words = text.split(/\s+/);
    
    // Words to emphasize
    const importantWords = ['actually', 'literally', 'seriously', 'honestly', 'truth', 
      'real', 'shocking', 'amazing', 'incredible', 'unexpected', 'surprising'];
    
    words.forEach(word => {
      const lowerWord = word.toLowerCase().replace(/[^a-z]/g, '');
      if (importantWords.includes(lowerWord)) {
        emphasisWords.push(word);
      }
    });
    
    return [...new Set(emphasisWords)]; // Remove duplicates
  }

  /**
   * Generate SRT subtitle file content
   */
  private generateSRT(text: string, durationSeconds: number): string {
    const words = text.split(/\s+/);
    const wordsPerSubtitle = 8; // Average words per subtitle line
    const secondsPerWord = 0.3; // Average seconds per word
    const gapBetweenSubtitles = 0.5;
    
    let srtContent = '';
    let subtitleIndex = 1;
    let currentPosition = 0;
    let currentWordCount = 0;
    let subtitleStartTime = 0;
    
    words.forEach((word, index) => {
      currentWordCount++;
      currentPosition += word.length + 1; // +1 for space
      
      // Start a new subtitle
      if (currentWordCount === 1) {
        subtitleStartTime = index * secondsPerWord;
      }
      
      // End subtitle
      if (currentWordCount >= wordsPerSubtitle || index === words.length - 1) {
        const startTime = this.formatSRTTime(subtitleStartTime);
        const endTime = this.formatSRTTime(subtitleStartTime + (currentWordCount * secondsPerWord) + gapBetweenSubtitles);
        
        const subtitleText = words.slice(index - currentWordCount + 1, index + 1).join(' ');
        
        srtContent += `${subtitleIndex}\n`;
        srtContent += `${startTime} --> ${endTime}\n`;
        srtContent += `${subtitleText}\n\n`;
        
        subtitleIndex++;
        currentWordCount = 0;
      }
    });
    
    return srtContent;
  }

  /**
   * Format time for SRT (HH:MM:SS,mmm)
   */
  private formatSRTTime(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const millis = Math.floor((seconds % 1) * 1000);
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')},${millis.toString().padStart(3, '0')}`;
  }

  /**
   * Get all voiceover preps
   */
  async getVoiceoverPreps(approved?: boolean): Promise<VoiceoverPrepDocument[]> {
    const query: any = {};
    if (approved !== undefined) query.isApproved = approved;
    
    return this.voiceoverPrepModel.find(query).sort({ createdAt: -1 }).exec();
  }

  /**
   * Get voiceover prep by ID
   */
  async getVoiceoverPrepById(id: string): Promise<VoiceoverPrepDocument | null> {
    return this.voiceoverPrepModel.findById(id).exec();
  }

  /**
   * Approve voiceover prep
   */
  async approveVoiceoverPrep(id: string): Promise<VoiceoverPrepDocument | null> {
    return this.voiceoverPrepModel
      .findByIdAndUpdate(id, { isApproved: true, approvedAt: new Date() }, { new: true })
      .exec();
  }
}
