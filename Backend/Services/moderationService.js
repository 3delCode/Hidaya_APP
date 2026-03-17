// services/moderationService.js
const db = require('../Config/db');
const axios = require('axios');
const cron = require('node-cron');
const Filter = require('bad-words');
const franc = require('franc');
const nlp = require('compromise');

// =====================================
// 🎨 CONSOLE COLORS
// =====================================
const colors = {
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    purple: '\x1b[35m',
    cyan: '\x1b[36m',
    reset: '\x1b[0m'
};

class ModerationService {
    constructor() {
        this.filter = new Filter();
        
        // =====================================
        // 📝 كلمات عربية وعامية ممنوعة
        // =====================================
        this.arabicBadWords = [
            // كلمات نابية أساسية
            'كسم', 'كسمك', 'كسمها', 'كس', 'كس اختك', 'كس امك',
            'شرموط', 'شرموطة', 'عرص', 'خول', 'متناك', 'منيوك',
            'ابن الوسخة', 'يا كلب', 'يا حيوان', 'يا غبي', 'يا أهبل',
            
            // أفعال نابية
            'انيك', 'انيكك', 'انيك امك', 'ينيك', 'ينيك امه',
            'نيك', 'نيكني', 'نيج', 'ينيج',
            
            // أعضاء جسدية
            'زب', 'زبر', 'طيز', 'طيزك', 'عير',
            
            // قذارة
            'خرة', 'خرا', 'زفت', 'وسخ', 'قرف',
            
            // ألفاظ نساء
            'قحبة', 'قحب', 'عاهرة', 'شرموط', 'شرموطة',
            
            // ألفاظ متقدمة
            'يا ابن المتناكة', 'يا ابن الشرموطة',
            'المنيوك', 'المتناكة', 'الشرموط',
            
            // عامية مصرية
            'يا نجم', 'يا عم', 'يا باشا', // دي مش وحشة بس للتوضيح
            
            // كلمات مصرية نابية
            'منيك', 'منيوكة', 'خول', 'خولات',
            'متناك', 'منتاك', 'ابن المرة',
            'يا واد', 'يا واد يا متناك', 'يا ابن المتناكة',
            
            // كلمات خليجية
            'يا ابن الحرام', 'يا حرامي', 'يا كلب',
            
            // كلمات دينية حساسة (للكراهية)
            'الكافر', 'اليهودي', 'النصراني', 'المشرك',
            'حكم بالردة', 'تكفير', 'خارج عن الملة'
        ];

        // =====================================
        // 📝 كلمات حساسة إضافية (إنجليزي + عربي)
        // =====================================
        this.sensitiveWords = [
            // إنجليزي
            'sex', 'porn', 'fuck', 'shit', 'asshole', 'bitch',
            'kill', 'murder', 'weapon', 'gun', 'bomb',
            'terrorist', 'isis', 'al-qaeda',
            
            // عربي
            ...this.arabicBadWords
        ];
        
        // إضافة الكلمات العربية للمكتبة
        this.arabicBadWords.forEach(word => {
            this.filter.addWords(word);
        });
        
        // تهيئة cron job للتقارير اليومية
        this.initCronJobs();
        
        console.log(`${colors.green}✅ نظام الرقابة الآلية جاهز (مع دعم العربية)${colors.reset}`);
        console.log(`${colors.blue}📝 عدد الكلمات الممنوعة: ${this.sensitiveWords.length} كلمة${colors.reset}`);
    }

    // =====================================
    // 🎯 تحليل النص المتقدم (معدل للعربية)
    // =====================================
    async analyzeText(text) {
        try {
            const results = {
                isProfane: false,
                profanityScore: 0,
                hateSpeech: false,
                hateSpeechScore: 0,
                spam: false,
                spamScore: 0,
                violence: false,
                violenceScore: 0,
                language: '',
                sentiment: 0,
                confidence: 0,
                flaggedWords: []
            };

            if (!text) return results;

            // 1. الكشف عن الكلمات البذيئة (إنجليزي + عربي)
            results.isProfane = this.filter.isProfane(text);
            
            // 2. كشف متقدم للعربية
            const lowerText = text.toLowerCase();
            const foundWords = this.sensitiveWords.filter(word => 
                lowerText.includes(word.toLowerCase())
            );

            if (foundWords.length > 0) {
                results.isProfane = true;
                results.flaggedWords = foundWords;
                results.profanityScore += Math.min(foundWords.length * 0.2, 0.8);
            }
            
            // 3. حساب درجة البذاءة
            if (results.isProfane && text) {
                const words = text.split(/\s+/);
                const profaneWords = words.filter(word => 
                    this.filter.isProfane(word) || 
                    this.sensitiveWords.some(bad => word.toLowerCase().includes(bad.toLowerCase()))
                );
                results.profanityScore = Math.max(
                    results.profanityScore,
                    profaneWords.length / words.length
                );
            }
            
            // 4. كشف خطاب الكراهية
            const hatePatterns = [
                /kill\s+(all|every|muslim|christian|jew)/i,
                /(death|die)\s+to/i,
                /(hate|despise)\s+(all|every)/i,
                /اقتل\s+(كل|جميع)/i,
                /احرق\s+(كل|جميع)/i,
                /يكفر|تکفیر|كافر|kafir/i,
                /يحرق|يقتل|يذبح/i,
                /نجس|قذر|وسخ/i,
                /كلب|خنزير|حيوان/i
            ];
            
            hatePatterns.forEach(pattern => {
                if (pattern.test(text)) {
                    results.hateSpeech = true;
                    results.hateSpeechScore += 0.3;
                }
            });

            // 5. كشف العنف
            const violenceWords = [
                'kill', 'murder', 'bomb', 'attack', 'shoot',
                'اقتل', 'اذبح', 'فجر', 'ضرب', 'اعتدى',
                'سكين', 'مسدس', 'بندقية', 'سلاح'
            ];
            violenceWords.forEach(word => {
                if (text.toLowerCase().includes(word)) {
                    results.violence = true;
                    results.violenceScore += 0.2;
                }
            });

            // 6. تحديد اللغة
            try {
                results.language = franc(text);
            } catch (e) {
                results.language = 'ar'; // افتراضي عربي
            }
            
            // 7. حساب الثقة الإجمالية
            results.confidence = Math.min(
                (results.isProfane ? results.profanityScore : 0) +
                (results.hateSpeech ? results.hateSpeechScore : 0) +
                (results.violence ? results.violenceScore : 0),
                1.0
            );

            results.hateSpeechScore = Math.min(results.hateSpeechScore, 1);
            results.violenceScore = Math.min(results.violenceScore, 1);

            // 8. طباعة تحذير لو لقى كلمات ممنوعة
            if (results.flaggedWords.length > 0) {
                console.log(`${colors.yellow}⚠️ كلمات ممنوعة detected: ${results.flaggedWords.join(', ')}${colors.reset}`);
            }

            return {
                success: true,
                ...results,
                flagged: results.confidence > 0.3 // عتبة منخفضة للعربية
            };

        } catch (error) {
            console.error(`${colors.red}❌ خطأ في تحليل النص:${colors.reset}`, error.message);
            return {
                success: false,
                error: error.message,
                flagged: false,
                confidence: 0
            };
        }
    }

    // =====================================
    // 🖼️ تحليل الصور
    // =====================================
    async analyzeImage(imageUrl) {
        try {
            console.log(`${colors.blue}🖼️ تحليل صورة: ${imageUrl}${colors.reset}`);
            
            const results = {
                nudity: false,
                nudityScore: 0,
                violence: false,
                violenceScore: 0,
                weapons: false,
                weaponsDetected: [],
                categories: []
            };

            // محاكاة تحليل الصورة
            results.nudityScore = Math.random() * 0.3;
            results.nudity = results.nudityScore > 0.7;
            
            results.violenceScore = Math.random() * 0.2;
            results.violence = results.violenceScore > 0.7;
            results.weapons = results.violence;

            return {
                success: true,
                ...results,
                flagged: results.nudity || results.violence
            };

        } catch (error) {
            console.error(`${colors.red}❌ خطأ في تحليل الصورة:${colors.reset}`, error.message);
            return {
                success: false,
                error: error.message,
                flagged: false
            };
        }
    }

    // =====================================
    // 🎬 تحليل الفيديو
    // =====================================
    async analyzeVideo(videoUrl) {
        try {
            console.log(`${colors.blue}🎬 تحليل فيديو: ${videoUrl}${colors.reset}`);
            
            const results = {
                nudity: false,
                nudityScore: 0,
                violence: false,
                violenceScore: 0,
                weapons: false,
                weaponsDetected: [],
                duration: 0,
                flagged: false
            };

            results.nudityScore = Math.random() * 0.2;
            results.nudity = results.nudityScore > 0.7;
            results.violenceScore = Math.random() * 0.15;
            results.violence = results.violenceScore > 0.7;
            results.flagged = results.nudity || results.violence;

            return {
                success: true,
                ...results
            };

        } catch (error) {
            console.error(`${colors.red}❌ خطأ في تحليل الفيديو:${colors.reset}`, error.message);
            return {
                success: false,
                error: error.message,
                flagged: false
            };
        }
    }

    // =====================================
    // 🤖 الرقابة الشاملة
    // =====================================
    async moderatePost(postData) {
        const { content, mediaUrl, mediaType, userId, postId } = postData;
        
        let textResult = { flagged: false, confidence: 0, flaggedWords: [] };
        let mediaResult = { flagged: false, confidence: 0 };
        
        // 1. تحليل النص
        if (content) {
            textResult = await this.analyzeText(content);
        }
        
        // 2. تحليل الوسائط
        if (mediaUrl && mediaType) {
            if (mediaType === 'image') {
                mediaResult = await this.analyzeImage(mediaUrl);
            } else if (mediaType === 'video') {
                mediaResult = await this.analyzeVideo(mediaUrl);
            }
        }
        
        // 3. حساب النتيجة الإجمالية
        const totalConfidence = Math.max(textResult.confidence || 0, mediaResult.confidence || 0);
        const isFlagged = textResult.flagged || mediaResult.flagged;
        
        // 4. تسجيل القرار
        const decision = {
            timestamp: new Date(),
            content: content?.substring(0, 100),
            mediaType,
            textAnalysis: textResult,
            mediaAnalysis: mediaResult,
            totalConfidence,
            isFlagged,
            flaggedWords: textResult.flaggedWords || [],
            action: this.determineAction(totalConfidence, isFlagged)
        };

        // 5. تطبيق الإجراء
        await this.applyModerationAction(userId, postId, decision);

        // 6. تسجيل إحصائية
        await this.recordStats(decision);

        return {
            success: true,
            ...decision
        };
    }

    
// =====================================
// ⚖️ تحديد الإجراء المناسب (معدل)
// =====================================
determineAction(confidence, isFlagged) {
    if (!isFlagged) {
        return {
            type: 'allow',
            message: '✅ محتوى آمن'
        };
    }

    // لو فيه كلمات بذيئة، دايماً نخفي المنشور حتى لو أول مرة
    if (confidence > 0.3) {
        if (confidence > 0.7) {
            return {
                type: 'block',
                message: '❌ محتوى غير آمن - تم حظر المنشور',
                hidePost: true,
                confidenceLevel: 'high'
            };
        } else {
            return {
                type: 'review',
                message: '⚠️ محتوى مشبوه - تم إخفاؤه للمراجعة',
                hidePost: true,
                confidenceLevel: 'medium'
            };
        }
    } else {
        return {
            type: 'warn',
            message: '⚠️ إنذار - تم إخفاء المنشور',
            hidePost: true,
            confidenceLevel: 'low'
        };
    }
}
// =====================================
// 🚫 تطبيق إجراءات الرقابة
// =====================================
async applyModerationAction(userId, postId, decision) {
    try {
        // 1. تسجيل المخالفة دايماً
        await db.query(
            `INSERT INTO moderation_violations 
             (user_id, post_id, violation_type, confidence_score, ai_decision, action_taken)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                userId,
                postId,
                this.determineViolationType(decision),
                decision.totalConfidence,
                JSON.stringify(decision),
                decision.action.type
            ]
        );

        // 2. إخفاء المنشور في كل الأحوال (لأنه مخالف)
        await db.query(
            `UPDATE posts SET status = 'hidden' WHERE id = ?`,
            [postId]
        );

        // 3. تطبيق العقوبات حسب عدد المرات
        await this.applyPenalty(userId, decision);

        // 4. لو محتاج مراجعة بشرية
        if (decision.action.type === 'review' && decision.confidenceLevel === 'medium') {
            await db.query(
                `INSERT INTO moderation_queue (post_id, content, media_url, ai_analysis, risk_score)
                 VALUES (?, ?, ?, ?, ?)`,
                [
                    postId,
                    decision.content,
                    null,
                    JSON.stringify(decision),
                    decision.totalConfidence
                ]
            );
        }

    } catch (error) {
        console.error(`${colors.red}❌ خطأ في تطبيق الرقابة:${colors.reset}`, error.message);
    }
}

// =====================================
// 🔨 تطبيق العقوبات التدريجية (معدل)
// =====================================
async applyPenalty(userId, decision) {
    try {
        // جلب عدد المخالفات في آخر 30 يوم
        const [violations] = await db.query(
            `SELECT COUNT(*) as count FROM moderation_violations 
             WHERE user_id = ? AND created_at > DATE_SUB(NOW(), INTERVAL 30 DAY)`,
            [userId]
        );

        const count = violations[0].count;
        
        // =====================================
        // 📋 نظام العقوبات التدريجي الصحيح
        // =====================================
        
        // الحالة 1: أول مخالفة (count = 1) → إنذار فقط (من غير تغيير حالة الحساب)
        if (count === 1) {
            await this.sendNotification(
                userId, 
                '⚠️ إنذار مع إخفاء المنشور',
                'تم رصد محتوى غير مناسب في منشورك وتم إخفاؤه. هذه أول مخالفة لك، الرجاء الالتزام بسياسات المجتمع.'
            );
            
            console.log(`${colors.yellow}⚠️ أول مخالفة للمستخدم ${userId} - تم إخفاء المنشور وإرسال إنذار${colors.reset}`);
            return; // ⭐ مهم: مبنغيرش حالة المستخدم
        }
        
        // الحالة 2: مخالفة ثانية (count = 2) → تعليق 7 أيام
        else if (count === 2) {
            const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
            const reason = 'مخالفة متكررة - تعليق 7 أيام';
            
            // تحديث حالة المستخدم لـ inactive
            await db.query(`UPDATE users SET status = 'inactive' WHERE id = ?`, [userId]);
            
            // تسجيل الحظر
            await db.query(
                `INSERT INTO moderation_bans (user_id, ban_type, expires_at, reason, created_by)
                 VALUES (?, 'temp', ?, ?, 'ai')`,
                [userId, expiresAt, reason]
            );
            
            await this.sendNotification(
                userId, 
                '⏳ تعليق مؤقت 7 أيام',
                reason
            );
            
            console.log(`${colors.orange}⏳ تعليق المستخدم ${userId} 7 أيام (المخالفة رقم 2)${colors.reset}`);
        }
        
        // الحالة 3: مخالفة ثالثة فأكثر (count >= 3) → حظر دائم
        else if (count >= 3) {
            const reason = 'تجاوز الحد المسموح من المخالفات - حظر دائم';
            
            // تحديث حالة المستخدم لـ banned
            await db.query(`UPDATE users SET status = 'banned' WHERE id = ?`, [userId]);
            
            // تسجيل الحظر
            await db.query(
                `INSERT INTO moderation_bans (user_id, ban_type, expires_at, reason, created_by)
                 VALUES (?, 'permanent', NULL, ?, 'ai')`,
                [userId, reason]
            );
            
            await this.sendNotification(
                userId, 
                '🚫 حظر دائم',
                reason
            );
            
            console.log(`${colors.red}🚫 حظر دائم للمستخدم ${userId} (المخالفة رقم ${count})${colors.reset}`);
        }

    } catch (error) {
        console.error(`${colors.red}❌ خطأ في تطبيق العقوبة:${colors.reset}`, error.message);
    }
}

    // =====================================
    // 📧 إرسال إشعار
    // =====================================
    async sendNotification(userId, title, message) {
        try {
            await db.query(
                `INSERT INTO notifications (user_id, type, title, message)
                 VALUES (?, 'moderation', ?, ?)`,
                [userId, title, message]
            );
        } catch (error) {
            console.error(`${colors.red}❌ خطأ في إرسال الإشعار:${colors.reset}`, error.message);
        }
    }

    // =====================================
    // 📊 تسجيل الإحصائيات
    // =====================================
    async recordStats(decision) {
        try {
            const today = new Date().toISOString().split('T')[0];
            
            await db.query(
                `INSERT INTO moderation_stats (date, total_posts_checked, flagged_posts, ai_decisions)
                 VALUES (?, 1, ?, 1)
                 ON DUPLICATE KEY UPDATE
                 total_posts_checked = total_posts_checked + 1,
                 flagged_posts = flagged_posts + ?,
                 ai_decisions = ai_decisions + 1`,
                [today, decision.isFlagged ? 1 : 0, decision.isFlagged ? 1 : 0]
            );
        } catch (error) {
            console.error(`${colors.red}❌ خطأ في تسجيل الإحصائيات:${colors.reset}`, error.message);
        }
    }

    // =====================================
    // 🔍 تحديد نوع المخالفة
    // =====================================
    determineViolationType(decision) {
        if (decision.mediaAnalysis?.nudity) return 'nudity';
        if (decision.mediaAnalysis?.violence) return 'violence';
        if (decision.textAnalysis?.hateSpeech) return 'hate_speech';
        if (decision.textAnalysis?.isProfane) return 'harassment';
        if (decision.textAnalysis?.spam) return 'spam';
        return 'other';
    }

    // =====================================
    // ⏰ تهيئة المهام المجدولة
    // =====================================
    initCronJobs() {
        // تقرير يومي كل يوم في الساعة 11 مساءً
        cron.schedule('0 23 * * *', async () => {
            await this.generateDailyReport();
        });

        // تنظيف queue كل ساعة
        cron.schedule('0 * * * *', async () => {
            await this.cleanupQueue();
        });

        console.log(`${colors.blue}✅ تم تفعيل المهام المجدولة${colors.reset}`);
    }

    // =====================================
    // 📈 توليد تقرير يومي
    // =====================================
    async generateDailyReport() {
        try {
            const [stats] = await db.query(
                `SELECT * FROM moderation_stats WHERE date = CURDATE() - INTERVAL 1 DAY`,
                []
            );

            console.log(`\n${colors.purple}═══════════════════════════════════════════${colors.reset}`);
            console.log(`${colors.purple}📊 تقرير الرقابة اليومي${colors.reset}`);
            console.log(`${colors.purple}═══════════════════════════════════════════${colors.reset}`);
            
            if (stats.length > 0) {
                const s = stats[0];
                console.log(`📝 منشورات تم فحصها: ${s.total_posts_checked}`);
                console.log(`🚫 منشورات مخالفة: ${s.flagged_posts}`);
                console.log(`🤖 قرارات AI: ${s.ai_decisions}`);
                console.log(`👥 مراجعات بشرية: ${s.human_reviews}`);
                console.log(`⛔ حالات حظر: ${s.bans_issued}`);
            } else {
                console.log('لا توجد إحصائيات لليوم السابق');
            }
            
            console.log(`${colors.purple}═══════════════════════════════════════════${colors.reset}\n`);

        } catch (error) {
            console.error(`${colors.red}❌ خطأ في توليد التقرير:${colors.reset}`, error.message);
        }
    }

    // =====================================
    // 🧹 تنظيف Queue
    // =====================================
    async cleanupQueue() {
        try {
            await db.query(
                `DELETE FROM moderation_queue 
                 WHERE created_at < DATE_SUB(NOW(), INTERVAL 7 DAY) 
                 AND status = 'pending'`,
                []
            );
            
            console.log(`${colors.cyan}✅ تم تنظيف moderation queue${colors.reset}`);
        } catch (error) {
            console.error(`${colors.red}❌ خطأ في تنظيف queue:${colors.reset}`, error.message);
        }
    }

    // =====================================
    // 🧪 دالة اختبار
    // =====================================
    async testModeration() {
        console.log(`${colors.yellow}🧪 بدء اختبار نظام الرقابة...${colors.reset}`);
        
        const testTexts = [
            'السلام عليكم ورحمة الله',
            'كسمك يا ابن الكلب',
            'I will kill you',
            'انت حيوان يا كلب',
            'محتوى عادي طبيعي',
            'يا ابن الشرموطة'
        ];
        
        for (const text of testTexts) {
            const result = await this.analyzeText(text);
            console.log(`\n📝 النص: "${text}"`);
            console.log(`   النتيجة: ${result.flagged ? '❌ مخالف' : '✅ آمن'} (الثقة: ${Math.round(result.confidence * 100)}%)`);
            if (result.flaggedWords.length > 0) {
                console.log(`   الكلمات الممنوعة: ${result.flaggedWords.join(', ')}`);
            }
        }
        
        console.log(`\n${colors.green}✅ تم الانتهاء من الاختبار${colors.reset}`);
    }
}

module.exports = new ModerationService();