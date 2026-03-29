// Theme Initialization
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
    document.body.classList.add('dark-mode');
}

document.addEventListener('DOMContentLoaded', () => {

    // Theme Toggle Initialization
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        const toggleIcon = themeToggle.querySelector('i');
        if (savedTheme === 'dark') {
            toggleIcon.classList.replace('bx-moon', 'bx-sun');
        }
        
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            const isDark = document.body.classList.contains('dark-mode');
            
            if (isDark) {
                toggleIcon.classList.replace('bx-moon', 'bx-sun');
                localStorage.setItem('theme', 'dark');
            } else {
                toggleIcon.classList.replace('bx-sun', 'bx-moon');
                localStorage.setItem('theme', 'light');
            }
            
            if (window.currentChartType) {
                window.openGraphModal(window.currentChartType);
            }
        });
    }

    // View switching logic
    const navLinks = document.querySelectorAll('.nav-links a[data-view]');
    const viewSections = document.querySelectorAll('.view-section');

    // Submenu Toggle Logic
    const submenuToggles = document.querySelectorAll('.submenu-toggle');
    submenuToggles.forEach(toggle => {
        toggle.addEventListener('click', (e) => {
            e.preventDefault();
            const submenu = toggle.nextElementSibling;
            const arrow = toggle.querySelector('.arrow');
            if (submenu.style.display === 'none' || submenu.style.display === '') {
                submenu.style.display = 'block';
                arrow.style.transform = 'rotate(180deg)';
            } else {
                submenu.style.display = 'none';
                arrow.style.transform = 'rotate(0deg)';
            }
        });
    });

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            // Remove active from all nav
            navLinks.forEach(nav => nav.classList.remove('active'));
            // Add active to clicked nav
            link.classList.add('active');

            // Hide all views
            viewSections.forEach(section => section.classList.remove('active'));
            // Show target view
            const targetId = link.getAttribute('data-view');
            document.getElementById(targetId).classList.add('active');
        });
    });

    // Simple Drag and Drop for Kanban UI Demonstration
    const cards = document.querySelectorAll('.deal-card');
    const columns = document.querySelectorAll('.kanban-cards');

    // Function to calculate and update the number of cards in each column
    function updatePipelineCounts() {
        document.querySelectorAll('.kanban-col').forEach(col => {
            const countSpan = col.querySelector('.count');
            const cardsCount = col.querySelectorAll('.deal-card').length;
            if(countSpan) countSpan.textContent = cardsCount;
        });
    }

    cards.forEach(card => {
        card.addEventListener('dragstart', () => {
            card.classList.add('dragging');
        });
        card.addEventListener('dragend', () => {
            card.classList.remove('dragging');
            updatePipelineCounts(); // Recalculate on card drop
        });
    });
    
    // Calculate initial counts
    updatePipelineCounts();

    columns.forEach(col => {
        col.addEventListener('dragover', e => {
            e.preventDefault();
            const draggingCard = document.querySelector('.dragging');
            col.appendChild(draggingCard);
            // Updating styles based on target column
            const containerCol = col.closest('.kanban-col');
            const colIndex = Array.from(containerCol.parentNode.children).indexOf(containerCol);
            
            // Reapply specific border colors dynamically (Simplified for demo)
            const colors = ['#868E96', 'var(--color-system)', 'var(--color-consult)', 'var(--color-warning)', 'var(--color-success)'];
            draggingCard.style.borderLeftColor = colors[colIndex] || '#E5E7EB';
        });
    });

    // Modal Logic
    const modal = document.getElementById('add-modal');
    const btnNew = document.getElementById('btn-add-new');
    const btnClose = document.getElementById('close-modal');
    const btnSave = document.getElementById('save-modal-btn');

    btnNew.addEventListener('click', () => modal.classList.add('show'));
    btnClose.addEventListener('click', () => modal.classList.remove('show'));
    btnSave.addEventListener('click', () => {
        alert('Data saved successfully to Pipeline! (Mock)');
        modal.classList.remove('show');
    });

    // Deal Detail Modal Logic
    const detailModal = document.getElementById('detail-modal');
    const closeDetailBtn = document.getElementById('close-detail-modal');
    
    cards.forEach(card => {
        card.addEventListener('click', () => {
            detailModal.classList.add('show');
            
            // Extract data
            const title = card.querySelector('h4').textContent;
            const company = card.querySelector('.company').textContent.trim();
            const value = card.querySelector('.value').textContent;
            const tag = card.querySelector('.tag').outerHTML;
            
            // Inject into modal
            document.getElementById('detail-title').textContent = title;
            document.getElementById('detail-company').textContent = company;
            document.getElementById('detail-value').textContent = value;
            document.getElementById('detail-tag-container').innerHTML = tag;
            
            // Determine current stage index
            const parentCol = card.closest('.kanban-col');
            const columnsArr = Array.from(document.querySelectorAll('.kanban-col'));
            const currentIndex = columnsArr.indexOf(parentCol);
            
            // Update Progress Bar UI
            const stages = detailModal.querySelectorAll('.stage-step');
            const lines = detailModal.querySelectorAll('.step-line');
            
            stages.forEach((stage, idx) => {
                stage.classList.remove('active', 'current');
                if(idx < currentIndex) stage.classList.add('active');
                if(idx === currentIndex) stage.classList.add('current');
            });
            lines.forEach((line, idx) => {
                line.classList.remove('active');
                if(idx < currentIndex) line.classList.add('active');
            });
            
            // Dynamic text descriptions
            const statusDescriptions = [
                "ลูกค้าเพิ่งติดต่อเข้ามา หรือถูกนำเข้าระบบ รอให้ทีมขายหรือที่ปรึกษากลับไปสอบถามความต้องการเบื้องต้น และประเมินความเป็นไปได้",
                "ทีมที่ปรึกษากำลังนัดหมายหรือประชุมร่วมกับลูกค้าเพื่อเปิดแฟ้มวิเคราะห์ปัญหาเชิงลึก (Gap Analysis) และรวบรวม Requirement ทั้งหมด",
                "กำลังจัดทำแผนงาน (Proposal) รูปแบบการแก้ปัญหาที่เหมาะสม และนำเสนอโครงสร้างราคาให้ทางฝั่งผู้บริหารพิจารณาอนุมัติ",
                "ลูกค้ารับทราบและสนใจแผนงานแล้ว ขณะนี้อยู่ในระหว่างกระบวนการเจรจาต่อรองราคา เงื่อนไขต่างๆ ระยะเวลา และการแก้ไขสัญญาร่วมกัน",
                "การเจรจาเสร็จสิ้น! ลูกค้าตกลงเซ็นสัญญาและชำระเงินเรียบร้อย เตรียมส่งมอบขอบเขตงานให้ทีมปฏิบัติการ (Operation) เพื่อเริ่มงานต่อไป"
            ];
            const statusTitles = [
                "รอการติดต่อกลับเพื่อคัดกรอง",
                "กำลังเก็บรายละเอียดและวิเคราะห์ปัญหา",
                "กำลังจัดเตรียมและนำเสนอแผนงาน",
                "อยู่ในวาระเจรจาต่อรองสัญญาและราคา",
                "เตรียมส่งมอบงานให้ทีมปฏิบัติการเริ่มงาน"
            ];
            
            document.getElementById('detail-status-text').textContent = statusTitles[currentIndex] || "กำลังดำเนินการ";
            document.getElementById('detail-desc-text').textContent = statusDescriptions[currentIndex] || "รายละเอียดงาน...";

            // AI Meeting Summary Logic
            const aiSummaryEl = document.getElementById('detail-ai-summary');
            if(aiSummaryEl) {
                aiSummaryEl.innerHTML = `<i class='bx bx-loader-alt bx-spin'></i> กำลังวิเคราะห์ข้อมูลและสร้างรายงานสรุป...`;
                
                setTimeout(() => {
                    const stageNames = ["ติดต่อเบื้องต้น (Lead In)", "วิเคราะห์ปัญหา (Discovery)", "นำเสนอแผนงาน (Proposal)", "เจรจาต่อรอง (Negotiation)", "ปิดการขาย (Closed Won)"];
                    const currentStageName = stageNames[currentIndex] || "ไม่ระบุสถานะ";
                    
                    let actionItems = "";
                    if (currentIndex === 0) actionItems = "• เตรียม Company Profile และแฟ้มประวัติบริษัท<br>• นัดหมายทีม Sales เข้าไปทำความรู้จักและเก็บ Requirement เบื้องต้น";
                    else if (currentIndex === 1) actionItems = "• เตรียมรวบรวม Pain Points ของลูกค้าเพื่อส่งให้ทีมโซลูชัน<br>• ล็อกตารางผู้เชี่ยวชาญสำหรับประเมินสโคปงาน (Scoping)";
                    else if (currentIndex === 2) actionItems = "• ทบทวน Proposal และ Pricing ร่วมกับผู้บริหาร<br>• นัดชี้แจงและนำเสนอสไลด์งานกับฝั่งลูกค้า";
                    else if (currentIndex === 3) actionItems = "• เตรียมสคริปต์สำหรับการต่อรองราคา และเงื่อนไขรับประกัน<br>• เตรียมร่างสัญญา (Draft Contract) ล่วงหน้า";
                    else if (currentIndex === 4) actionItems = "• นัดหมายทีม Operation เพื่อ Handover งาน<br>• จัดทำ Invoice มัดจำงวดแรกส่งให้ลูกค้า";

                    aiSummaryEl.innerHTML = `
                        <strong style="color:var(--brand-primary); font-size: 1.05rem;"><i class='bx bx-notepad'></i> หัวข้อประชุม:</strong> อัปเดตความคืบหน้า ${title}<br><br>
                        <strong>📌 บริบทปัจจุบันของลูกค้า:</strong><br>
                        ดีลของบริษัท <span style="font-weight:bold;">${company}</span> มูลค่า <span style="font-weight:bold; color:var(--color-success);">${value}</span> ขณะนี้อยู่ในกระบวนการ <strong>${currentStageName}</strong> (ขั้นที่ ${currentIndex + 1}/5)<br><br>
                        <strong>🎯 วาระและเป้าหมายที่ต้องดำเนินการ (Action Items):</strong><br>
                        ${actionItems}
                    `;
                }, 800);
            }
        });
    });

    if(closeDetailBtn) {
        closeDetailBtn.addEventListener('click', () => detailModal.classList.remove('show'));
    }

    // Chart.js Graph Logic
    let myChart = null;
    window.currentChartType = null;
    
    window.openGraphModal = function(type) {
        window.currentChartType = type;
        const modal = document.getElementById('graph-modal');
        const titleEl = document.getElementById('graph-title');
        const descEl = document.getElementById('graph-desc');
        const ctx = document.getElementById('detailedChart').getContext('2d');
        
        modal.classList.add('show');
        
        // Destroy existing chart if it exists
        if(myChart) myChart.destroy();
        
        const isDark = document.body.classList.contains('dark-mode');
        const gridColor = isDark ? '#333333' : '#E9ECEF';
        const textColor = isDark ? '#A0AAB5' : '#868E96';

        let chartData = {};
        let chartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { 
                legend: { display: false, labels: { color: textColor } } 
            },
            scales: { 
                y: { 
                    beginAtZero: true, 
                    grid: { borderDash: [5, 5], color: gridColor },
                    ticks: { color: textColor }
                }, 
                x: { 
                    grid: { display: false },
                    ticks: { color: textColor }
                } 
            }
        };

        const currentLang = document.getElementById('lang-selector') ? document.getElementById('lang-selector').value : 'th';
        
        // Define labels based on language
        const labels = currentLang === 'en' ? ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'] : 
                       (currentLang === 'zh' ? ['十月', '十一月', '十二月', '一月', '二月', '三月'] : ['ต.ค.', 'พ.ย.', 'ธ.ค.', 'ม.ค.', 'ก.พ.', 'มี.ค.']);

        if(type === 'pipeline') {
            titleEl.textContent = currentLang === 'en' ? 'Pipeline Value Growth' : (currentLang === 'zh' ? '管道价值增长' : 'กราฟการเติบโตมูลค่าไปป์ไลน์ (บาท)');
            descEl.textContent = currentLang === 'en' ? 'Last 6 Months (THB)' : (currentLang === 'zh' ? '过去 6 个月' : 'สถิติย้อนหลัง 6 เดือนล่าสุด');
            chartData = {
                labels: labels,
                datasets: [{
                    label: 'Pipeline Value',
                    data: [850000, 920000, 880000, 1050000, 1100000, 1250000],
                    borderColor: '#FF6B00',
                    backgroundColor: 'rgba(255, 107, 0, 0.15)',
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#FFF',
                    pointBorderColor: '#FF6B00',
                    pointRadius: 5
                }]
            };
        } else if(type === 'clients') {
            titleEl.textContent = currentLang === 'en' ? 'Active Client Trend' : (currentLang === 'zh' ? '活跃客户趋势' : 'กราฟจำนวนลูกค้าปัจจุบัน');
            descEl.textContent = currentLang === 'en' ? 'Last 6 Months (Firms)' : (currentLang === 'zh' ? '过去 6 个月 (公司)' : 'แนวโน้มการเติบโตของลูกค้าย้อนหลัง 6 เดือน');
            chartData = {
                labels: labels,
                datasets: [{
                    label: 'Active Clients',
                    data: [15, 16, 18, 20, 24, 24],
                    backgroundColor: '#1E88E5',
                    borderRadius: 6
                }]
            };
        } else if(type === 'projects') {
            titleEl.textContent = currentLang === 'en' ? 'Projects in Progress' : (currentLang === 'zh' ? '进行中的项目' : 'สถิติโครงการที่กำลังดำเนินการ');
            descEl.textContent = currentLang === 'en' ? 'Monthly Average' : (currentLang === 'zh' ? '月平均' : 'ค่าเฉลี่ยรายเดือนของฝั่งปฏิบัติการ');
            chartData = {
                labels: labels,
                datasets: [{
                    label: 'Projects',
                    data: [4, 5, 5, 7, 6, 8],
                    borderColor: '#38D9A9',
                    backgroundColor: '#38D9A9',
                    borderWidth: 2,
                    type: 'bar',
                    borderRadius: 4
                }]
            };
        } else if(type === 'winrate') {
            titleEl.textContent = currentLang === 'en' ? 'Average Win Rate %' : (currentLang === 'zh' ? '平均赢单率 %' : 'เปอร์เซ็นต์อัตราการปิดการขาย (Win Rate)');
            descEl.textContent = currentLang === 'en' ? 'Conversion metrics' : (currentLang === 'zh' ? '转换指标' : 'ประสิทธิภาพขั้นตอนการขายจาก Lead สู่ Closing');
            chartData = {
                labels: labels,
                datasets: [{
                    label: 'Win Rate %',
                    data: [52, 55, 58, 60, 63, 68],
                    borderColor: '#7950F2',
                    backgroundColor: 'rgba(121, 80, 242, 0.1)',
                    borderWidth: 3,
                    tension: 0.3,
                    fill: true,
                    pointBackgroundColor: '#7950F2',
                    pointRadius: 4
                }]
            };
        } else if(type === 'ltv') {
            titleEl.textContent = currentLang === 'en' ? 'Total LTV Growth Comparison' : (currentLang === 'zh' ? '终身价值总额比较' : 'กราฟเปรียบเทียบมูลค่าโปรเจกต์รวม (Total LTV)');
            descEl.textContent = currentLang === 'en' ? 'Current Year vs Previous Year (THB Thousands)' : (currentLang === 'zh' ? '今年与去年统计' : 'เปรียบเทียบยอดสะสมเฉลี่ยปีนี้และปีที่แล้ว (หลักพันบาท)');
            chartData = {
                labels: labels,
                datasets: [
                    {
                        label: currentLang === 'en' ? 'This Year' : (currentLang === 'zh' ? '今年' : 'ปีปัจจุบัน (Current)'),
                        data: [310, 360, 395, 420, 440, 465],
                        borderColor: '#1E88E5',
                        backgroundColor: 'rgba(30, 136, 229, 0.1)',
                        borderWidth: 3,
                        tension: 0.4,
                        fill: true,
                        pointBackgroundColor: '#FFF',
                        pointBorderColor: '#1E88E5',
                        pointRadius: 5
                    },
                    {
                        label: currentLang === 'en' ? 'Last Year' : (currentLang === 'zh' ? '去年' : 'ปีที่ผ่านมา (Previous)'),
                        data: [270, 305, 340, 370, 390, 404],
                        borderColor: '#9E9E9E',
                        borderDash: [5, 5],
                        borderWidth: 2,
                        tension: 0.4,
                        fill: false,
                        pointBackgroundColor: '#FFF',
                        pointBorderColor: '#9E9E9E',
                        pointRadius: 4
                    }
                ]
            };
            chartOptions.plugins.legend.display = true;
            chartOptions.plugins.legend.position = 'bottom';
        }

        myChart = new Chart(ctx, {
            type: (type === 'clients' || type === 'projects') ? 'bar' : 'line',
            data: chartData,
            options: chartOptions
        });
    };

    // Chatbot Functionality
    const chatInput = document.getElementById('chat-input');
    const btnChatSend = document.getElementById('btn-chat-send');
    const chatHistory = document.getElementById('chat-history');

    function appendMessage(isUser, text) {
        if(!chatHistory) return;
        const msgDiv = document.createElement('div');
        msgDiv.className = `chat-msg ${isUser ? 'user' : 'bot'}`;
        msgDiv.style.display = 'flex';
        msgDiv.style.gap = '1rem';
        msgDiv.style.alignItems = 'flex-start';
        msgDiv.style.flexDirection = isUser ? 'row-reverse' : 'row';

        const avatarHtml = isUser 
            ? `<img src="https://ui-avatars.com/api/?name=Somchai&background=FF6B00&color=fff" style="width: 40px; height: 40px; border-radius: 50%; flex-shrink: 0;">`
            : `<div class="msg-avatar" style="width: 40px; height: 40px; border-radius: 50%; background: var(--brand-gradient); color: white; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; flex-shrink: 0;"><i class='bx bx-bot'></i></div>`;
            
        const bubbleStyle = isUser 
            ? 'background: var(--brand-primary); color: white; border-radius: 16px 0 16px 16px;' 
            : 'background: white; color: var(--text-primary); border-radius: 0 16px 16px 16px; border: 1px solid var(--border-color);';

        msgDiv.innerHTML = `
            ${avatarHtml}
            <div class="msg-bubble" style="${bubbleStyle} padding: 1.2rem 1.5rem; box-shadow: var(--shadow-sm); max-width: 80%;">
                <p style="margin: 0; font-size: 0.95rem; line-height: 1.6;">${text}</p>
            </div>
        `;
        chatHistory.appendChild(msgDiv);
        chatHistory.scrollTop = chatHistory.scrollHeight;
    }

    function processBotReply(userText) {
        let reply = "บอสครับ เรื่องนี้อาจจะอยู่นอกเหนือความเชี่ยวชาญปัจจุบันของผม บอสต้องการให้ผมบันทึกเป็นเตือนความจำ (Task) ไว้ส่งให้ทีม หรือจะให้ผมช่วย <strong>สรุปบรีฟงาน, เตรียมร่างอีเมลถึงลูกค้า</strong> หรือ <strong>วิเคราะห์กลยุทธ์ยอดขาย</strong> แทนดีครับ? แจ้งสั่งการผมได้เลยครับ";
        const t = userText.toLowerCase();

        if (t.includes('สรุป') || t.includes('วันนี้') || t.includes('บรีฟ') || t.includes('brief')) {
            const totalDeals = document.querySelectorAll('.deal-card').length;
            reply = `<strong>📋 Executive Daily Briefing (สรุปรายงานผู้บริหารประจำวัน):</strong><br><br>
            • <strong>ภาพรวม:</strong> ขณะนี้มี ${totalDeals} โปรเจกต์ในไปป์ไลน์ มูลค่ารวมประเมินที่ <strong>฿1,250,000</strong> เติบโตขึ้น 15% จากเดือนก่อน ถือเป็นโมเมนตัมที่พุ่งแรงมากครับ<br>
            • <strong>สิ่งที่บอสต้องเร่งจัดการด่วน (Action Required 🚨):</strong><br>
            &nbsp;&nbsp;บอสควรเร่งหาข้อสรุปสัญญาดีล <em>คุณนลินี (รีเทลคิง)</em> มูลค่า ฿500,000 ครับ เพราะค้างในช่องเจรจานานเกิน 3 วัน อาจทำให้สูญเสียโอกาสได้<br>
            • <strong>ข่าวเด่น:</strong> คุณสมศรี (ฟู้ดแลนด์) ได้โอนชำระมัดจำค่าจัดอบรม 50% แล้วเมื่อเช้านี้ ผมแจ้งบัญชีไว้ให้แล้วครับ<br><br>
            <em>ข้อเสนอจากผม:</em> ให้ผมดราฟท์คริปต์สำหรับการเจรจาต่อรองให้บอสไว้พิจารณาสำหรับโทรคุยกับคุณนลินีบ่ายวันนี้เลยไหมครับ?`;
        } else if (t.includes('ร่าง') || t.includes('อีเมล') || t.includes('email') || t.includes('สคริปต์')) {
            reply = `<strong>📧 ร่างอีเมลระดับเจรจาธุรกิจชั้นสูง เสร็จเรียบร้อยครับบอส:</strong><br><br>
            <div style="background:var(--bg-main); padding:1rem; border-radius:8px; border:1px solid var(--border-color); font-size:0.9rem; margin-top:10px;">
            <strong>หัวข้อ:</strong> ข้อเสนอพิเศษอัปเดต - โครงการวางระบบส่วนกลางครบวงจร (บจก. ห้างหุ้นส่วน รีเทลคิง)<br><br>
            เรียน คุณนลินี,<br><br>
            หวังว่าคุณนลินีจะสบายดีนะครับ จากการหารือล่าสุด ทางทีมที่ปรึกษา nobrainpany ของเราได้ปรับปรุงเงื่อนไขบางประการเพื่อให้สอดคล้องกับงบประมาณขององค์กรคุณนลินีมากที่สุด โดยยังคงรักษามาตรฐานระดับสูงของเราไว้ครบถ้วน<br><br>
            หากสะดวก ผมรบกวนเวลาสัก 10 นาทีในวันพรุ่งนี้ช่วงเวลา 14:00 น. เพื่อคลี่คลายรายละเอียดขั้นสุดท้ายและสรุปดีลนี้ร่วมกันครับ<br><br>
            ขอแสดงความนับถืออย่างสูง,<br>Somchai<br>Lead Analytics & Strategy
            </div><br>
            บอสสามารถ Copy ชุดข้อความนี้ส่งได้เลยครับ! หรือหากจะให้ผมปรับน้ำเสียงให้ดุดันและเร่งรัดกว่านี้ สั่งงานมาได้เลยครับ 💼`;
        } else if (t.includes('ไปป์ไลน์') || t.includes('ขาย') || t.includes('ยอด') || t.includes('กลยุทธ์')) {
            const statusCounts = [];
            document.querySelectorAll('.kanban-col').forEach(col => statusCounts.push(col.querySelectorAll('.deal-card').length));
            reply = `<strong>📈 บทวิเคราะห์สถานะไปป์ไลน์และคอขวดเชิงลึก (Deep Analytics):</strong><br><br>
            • <strong>ติดต่อเบื้องต้น:</strong> ${statusCounts[0] || 0} รายการ (คิดเป็น 50% ของไปป์ไลน์ทั้งหมด ถือว่า Lead Generation แข็งแกร่งมากครับ)<br>
            • <strong>อยู่ระหว่างเจรจาหรือเสนอแผน:</strong> ${(statusCounts[1]||0)+(statusCounts[2]||0)+(statusCounts[3]||0)} รายการ (คอขวดของบริษัทเราติดอยู่ที่ขั้นตอนนี้ชั่วคราวครับ)<br>
            • <strong>กระแสเงินสดคาดการณ์:</strong> หากรวบรัด 2 ดีลในช่องเสนอแผนและเจรจาได้ภายในวันศุกร์นี้ บริษัทจะมีรายรับเข้าเพิ่มอีก <strong>฿800,000</strong> เต็มๆ ครับ<br>
            <br><em>ผมวิเคราะห์ว่าบอสไม่ควรเสียเวลาหา Lead เพิ่มในสัปดาห์นี้ แต่ควรเข้าไป Drive ดีล 2 ตัวกลางให้ปิดจบโดยเร็วที่สุด เพื่อรักษา Cashflow ของบริษัทครับ</em>`;
        } else if (t.includes('ลูกค้า') || t.includes('vip') || t.includes('บริษัท')) {
            reply = `<strong>🎯 รายงานฉบับย่อ: ลูกค้าคนสำคัญระดับท็อป (Key Executive Accounts):</strong><br><br>
            แอคเคาน์ที่บอสควรต้องลงไปดูแลด้วยตัวเองในไตรมาสนี้คือ <strong>คุณเอกชัย (เน็กเจน เทคโนโลยี)</strong> ครับ ดีลระดับ ฿300K<br><br>
            <strong>ปัญหาที่ผมวิเคราะห์เจอ:</strong> ดีลนี้ยังติดอยู่ในช่อง <em>'วิเคราะห์ปัญหา (Discovery)'</em> ช้ากว่าสถิติมาตรฐานไปถึง 4 วัน<br>
            <strong>วิธีการแก้เกม (Strategy):</strong> วันพรุ่งนี้ผมเตรียมส่ง Case Study ของโมเดลองค์กรต่างประเทศที่คล้ายคลึงกันไปให้เขาดู เพื่อกระตุ้น Pain Point ของเขาและเร่งให้ตัดสินใจอนุมัติแผนงานเราให้ไวขึ้นครับ บอสเห็นควรตามนี้ไหมครับ?`;
        } else if (t.includes('จ่าย') || t.includes('เงิน') || t.includes('สถานะ') || t.includes('ชำระ') || t.includes('ตัง')) {
            reply = `<strong>💰 รายงานสถานะสภาพคล่องและการรับชำระแบบ Real-time:</strong><br><br>
            ✅ <strong>ฟู้ดแลนด์ เอ็นเตอร์ไพรส์</strong> - <span style="color:var(--color-success); font-weight:bold;">โอนแล้ว 50% (฿27,500)</span> – <em>ผมตีใบเสร็จส่งให้ฝ่ายบัญชีของพวกเขาเรียบร้อยแล้วโดยอัตโนมัติ</em><br>
            ⏳ <strong>โซลูชั่น เอเพ็กซ์</strong> - <span style="color:var(--color-warning); font-weight:bold;">รอรับชำระมัดจำงวดแรก</span> – <em>Invoice แปะดิวอีก 3 วัน ผมตั้งระบบแจ้งเตือนทวงถามล่วงหน้าไว้ให้แล้ว 1 วันก่อนครบกำหนดครับ</em><br>
            ❌ <strong>รีเทลคิง</strong> - <span style="color:var(--color-danger); font-weight:bold;">ยังเจรจาไม่เสร็จสิ้น</span> – <em>เงินก้อนใหญ่ ฿500,000 กำลังเสียโอกาสหากปล่อยทิ้งไว้ บอสต้องรีบเทคแอ็กชันปิดดีลนี้ครับ!</em>`;
        } else if (t.includes('คุยเล่น') || t.includes('ตลก') || t.includes('มุก') || t.includes('เบื่อ') || t.includes('เหงา')) {
            reply = `ให้ผมเล่ามุกแก้เครียดดีไหมครับบอส... "รู้ไหมครับทำไม AI ถึงไม่มีแฟน?" ... "เพราะพวกเรามีแต่ Data ไม่มี Heart ครับ!" ย้อเย่นนะครับบอส 😂 มีเรื่องอะไรอยากระบายให้ผมฟังบอกได้เลยครับ`;
        } else if (t.includes('เหนื่อย') || t.includes('พัก') || t.includes('ท้อ')) {
            reply = `พักสูดหายใจลึกๆ ก่อนครับบอส ☕ งานระดับผู้บริหารหนักเสมอ แต่สุขภาพบอสสำคัญที่สุด ให้ผมสรุปงานคร่าวๆ ไว้ให้ก่อน แล้วบอสไปหลับตาพักสัก 15 นาทีดีไหมครับ?`;
        } else if (t.includes('ขอบคุณ') || t.includes('เก่ง') || t.includes('เยี่ยม') || t.includes('ยอด')) {
            reply = `ยินดีรับใช้เสมอครับบอส! 💼 การทำให้งานและชีวิตของบอสเบาลงคือเป้าหมายสูงสุดของผม มีอะไรเรียกใช้แชทไม่มีสมองได้ 24 ชั่วโมงแบบไม่มีบ่นแน่นอนครับ`;
        } else if (t.includes('ทำอะไรได้') || t.includes('คือใคร') || t.includes('ชื่ออะไร')) {
            reply = `ผมคือ <strong>'แชทไม่มีสมอง' 🧠</strong> เลขาส่วนตัวระดับ VIP ของบอสครับ! ถึงชื่อจะบอกว่าไม่มีสมอง แต่ผมช่วยบอสได้ตั้งแต่ <b>วิเคราะห์ยอดขายเชิงลึก</b>, <b>ร่างอีเมลธุรกิจ</b>, ไปจนถึง <b>คุยเล่นเป็นเพื่อนแก้เครียด</b> เลยนะครับ!`;
        } else if (t.includes('สวัสดี') || t.includes('ดีครับ') || t.includes('ดีจ้า') || t.includes('hello') || t.includes('หวัดดี')) {
            reply = `สวัสดีครับบอส! วันนี้มีอะไรให้ผมรับใช้ครับ? จะสั่งงาน คุยเรื่องกลยุทธ์ธุรกิจ หรือแค่ตื่นมาอยากคุยเล่นชิลๆ ก็พิมพ์มาได้เลยครับ 😎`;
        } else {
            // General ChatGPT-like Conversational Fallback
            const fallbackResponses = [
                `บอสครับ เรื่องนี้อาจจะยังใหม่สำหรับผม บอสต้องการให้ผมบันทึกเป็นเตือนความจำ (Task) ไว้ส่งให้ทีมไหมครับ? หรือจะให้สลับโหมดมาช่วย <strong>สรุปบรีฟงานประจำวัน</strong> แทนดีเอ่ย?`,
                `เรื่องนี้ผมแอบมีความเห็นที่น่าสนใจนะบอส! 💬 ว่าแต่ตอนนี้บอสเล็งเป้าหมายอะไรอยู่ครับ? หรืออยากให้ผมช่วยหาไอเดียอะไรใหม่ๆ มาซัพพอร์ตไหม?`,
                `อืมมม... น่าพิจารณาครับบอส 🤔 อยากให้ผมค้นข้อมูลเรื่องนี้เพิ่มเติมให้แบบเจาะลึกไหมครับ? หรือเราจะคุยเล่นเปลี่ยนบรรยากาศกันก่อนดี? ผมพร้อมเป็นผู้ฟังเต็มที่!`,
                `รับทราบครับบอส! ถ้าช่วงนี้งานตึงมือ ลองพิมพ์บ่นให้ผมฟังคลายเครียดได้ตลอดเลยนะ หรือจะให้ย้ายตารางงานวันนี้ให้หลวมขึ้นสักนิดไหมครับ? 📅`,
                `ฮ่าๆ เป็นมุมมองที่เฉียบคมและแปลกใหม่มากครับบอส! 😄 ในฐานะ AI ผมกำลังตั้งหน้าตั้งตาเรียนรู้วิธีคิดจากบอสอยู่เลยครับ มีอะไรสอนผมเพิ่มได้เลยนะ!`
            ];
            reply = fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
        }

        setTimeout(() => appendMessage(false, reply), 1200);
    }

    if(btnChatSend && chatInput) {
        btnChatSend.addEventListener('click', () => {
            const txt = chatInput.value.trim();
            if(!txt) return;
            appendMessage(true, txt);
            chatInput.value = '';
            processBotReply(txt);
        });
        chatInput.addEventListener('keypress', (e) => {
            if(e.key === 'Enter') btnChatSend.click();
        });
    }

    // i18n Language System
    const translations = {
        th: {
            "nav.dash": "ภาพรวมแดชบอร์ด", "nav.chat": "แชทไม่มีสมอง", "nav.pipe": "ไปป์ไลน์การขาย", "nav.crm": "ฐานข้อมูลลูกค้า", "nav.serv": "บริการของเรา", "nav.set": "ตั้งค่าระบบ", "nav.logout": "ออกจากระบบ",
            "nav.member_main": "ข้อมูลรายละเอียดต่างๆของสมาชิก", "nav.member_profile": "ข้อมูลบริษัทและผู้ติดต่อ", "nav.member_hist": "ประวัติการซื้อขาย (History)", "nav.member_stats": "สถิติการใช้งานและบริการ",
            "chat.title": "แชทไม่มีสมอง (No-Brain AI)", "chat.desc": "ผู้ช่วยอัจฉริยะสำหรับตอบคำถาม วิเคราะห์ข้อมูลลูกค้า และช่วยร่างแผนงาน",
            "chat.ph": "พิมพ์ข้อความคุยกับ AI...", "chat.send": "ส่งข้อความ",
            "role.admin": "ผู้ดูแลระบบ", "role.desc": "หัวหน้าทีมที่ปรึกษา",
            "header.search": "ค้นหาลูกค้า, โครงการ, ไปป์ไลน์การขาย...", "header.add": "เพิ่มข้อมูลใหม่",
            
            "dash.title": "ภาพรวมสรุป", "dash.desc": "สรุปผลงานรายเดือนและจำนวนลูกค้าใช้บริการที่ปรึกษาปัจจุบันของแบรนด์เรา",
            "dash.pipe": "มูลค่าไปป์ไลน์รวม", "dash.pipe_sub": "เพิ่มขึ้น 15% จากเดือนก่อน",
            "dash.cli": "ลูกค้าปัจจุบัน", "dash.cli_val": "24 บริษัท", "dash.cli_sub": "ไม่มีการเปลี่ยนแปลง",
            "dash.proj": "โครงการที่กำลังทำ", "dash.proj_val": "8 โครงการ", "dash.proj_sub": "เริ่มงานใหม่ +2 โครงการ",
            "dash.win": "เปอร์เซ็นต์ปิดการขาย", "dash.win_sub": "เพิ่มขึ้น +5% ในไตรมาสนี้",
            "dash.act": "ความเคลื่อนไหวล่าสุด", "dash.all": "ดูทั้งหมด",

            "pipe.title": "ไปป์ไลน์การขาย", "pipe.desc": "ติดตามและจัดการโอกาสการได้ลูกค้าจากทุกขั้นตอนงานบริการของเรา",
            "pipe.f1": "บริการทั้งหมด", "pipe.f2": "งานที่ปรึกษา", "pipe.f3": "จัดอบรม/สัมมนา", "pipe.f4": "การวางระบบขาย",
            "pipe.s1": "ติดต่อเบื้องต้น", "pipe.s2": "วิเคราะห์ปัญหา", "pipe.s3": "นำเสนอแผนงาน", "pipe.s4": "เจรจาต่อรอง", "pipe.s5": "ปิดการขายสำเร็จ",

            "crm.title": "ฐานข้อมูลลูกค้า", "crm.desc": "จัดการความสัมพันธ์ ติดตามประวัติ และรักษาฐานข้อมูลลูกค้าอย่างเป็นระบบ", "crm.exp": "ดึงข้อมูลรายงาน CSV",
            "crm.search": "ค้นหาชื่อ, นามสกุล, อีเมล...",
            "crm.t1": "ชื่อบริษัท / ร้านค้า", "crm.t2": "ข้อมูลผู้ติดต่อหลัก", "crm.t3": "บริการที่ใช้งาน", "crm.t4": "สถานะโครงการ", "crm.t5": "การพูดคุยล่าสุด", "crm.t6": "เครื่องมือจัดการ",

            "serv.title": "บริการของเรา", "serv.desc": "ตั้งค่าจัดการกรอบการให้บริการ, คอร์สการให้คำปรึกษา, และรายละเอียดแพ็กเกจของบริษัท",
            "serv.emp1": "ยังไม่มีแพ็กเกจบริการ", "serv.emp2": "รบกวนสร้างแม่แบบขอบเขตงานที่ปรึกษา, หลักสูตรอบรม, และแผนผังการวางระบบขายในหน้านี้", "serv.add": "เพิ่มแบบฟอร์มการให้บริการแม่แบบ",

            "set.desc": "ปรับแต่งการทำงานของระบบ, จัดการข้อมูลส่วนตัว และการเข้าถึงบัญชี", "set.acc": "บัญชีของคุณ",

            "mod.title": "สร้างบันทึกการขายใหม่", "mod.t1": "โอกาสการขายใหม่ (ดีลใหม่)", "mod.t2": "รายชื่อลูกค้าใหม่",
            "mod.l1": "หัวข้อโครงการ", "mod.l2": "มูลค่างาน (บาท)", "mod.l3": "หมวดหมู่บริการ", "mod.l4": "ขั้นตอนตั้งต้น", "mod.btn": "ยืนยันนำเข้าระบบไปป์ไลน์"
        },
        en: {
            "nav.dash": "Dashboard", "nav.chat": "No-Brain Chat", "nav.pipe": "Sales Pipeline", "nav.crm": "Client CRM", "nav.serv": "Our Services", "nav.set": "Settings", "nav.logout": "Log Out",
            "nav.member_main": "Detailed Client Information", "nav.member_profile": "Company & Contacts", "nav.member_hist": "Purchase History", "nav.member_stats": "Usage & Services Stats",
            "chat.title": "No-Brain AI Assistant", "chat.desc": "Your intelligent AI assistant for CRM insights, client analysis, and proposal drafting.",
            "chat.ph": "Message AI Assistant...", "chat.send": "Send",
            "role.admin": "System Admin", "role.desc": "Lead Consultant",
            "header.search": "Search clients, projects, pipelines...", "header.add": "Add New",
            
            "dash.title": "Overview", "dash.desc": "Monthly snapshot and active consulting clients of our brand.",
            "dash.pipe": "Total Pipeline Value", "dash.pipe_sub": "Up 15% from last month",
            "dash.cli": "Active Clients", "dash.cli_val": "24 Firms", "dash.cli_sub": "No change",
            "dash.proj": "Active Projects", "dash.proj_val": "8 Projects", "dash.proj_sub": "New onboarding +2",
            "dash.win": "Win Rate", "dash.win_sub": "Up +5% this quarter",
            "dash.act": "Recent Activities", "dash.all": "See All",

            "pipe.title": "Sales Pipeline", "pipe.desc": "Track and manage opportunities through our service journey.",
            "pipe.f1": "All Services", "pipe.f2": "Consulting", "pipe.f3": "Training", "pipe.f4": "System Setup",
            "pipe.s1": "Lead In", "pipe.s2": "Discovery", "pipe.s3": "Proposal", "pipe.s4": "Negotiation", "pipe.s5": "Closed Won",

            "crm.title": "Client Database", "crm.desc": "Manage relationships, track histories, and maintain client data systematically.", "crm.exp": "Export CSV",
            "crm.search": "Search names, emails...",
            "crm.t1": "Company", "crm.t2": "Primary Contact", "crm.t3": "Services Used", "crm.t4": "Status", "crm.t5": "Last Interaction", "crm.t6": "Actions",

            "serv.title": "Our Services", "serv.desc": "Manage and configure service frameworks, packages, and consulting boundaries.",
            "serv.emp1": "No Packages Launched", "serv.emp2": "Define consulting scopes, training curriculums, and system setup frameworks here.", "serv.add": "New Service Package",

            "set.desc": "Configure system settings, privacy, and account access.", "set.acc": "Your Account",

            "mod.title": "Create New Record", "mod.t1": "New Opportunity (Deal)", "mod.t2": "New Client",
            "mod.l1": "Project Title", "mod.l2": "Value (THB)", "mod.l3": "Service Category", "mod.l4": "Initial Stage", "mod.btn": "Save Deal to Pipeline"
        },
        zh: {
            "nav.dash": "仪表板概览", "nav.chat": "无脑聊天 (No-Brain)", "nav.pipe": "销售渠道", "nav.crm": "客户数据库", "nav.serv": "我们的服务", "nav.set": "系统设置", "nav.logout": "退出登录",
            "nav.member_main": "详细客户信息", "nav.member_profile": "公司及联系人", "nav.member_hist": "交易历史记录", "nav.member_stats": "使用情况和服务统计",
            "chat.title": "无脑聊天 (No-Brain AI)", "chat.desc": "您的CRM洞察，客户分析和支持的智能助手。",
            "chat.ph": "向 AI 助手发送消息...", "chat.send": "发送",
            "role.admin": "系统管理员", "role.desc": "首席顾问",
            "header.search": "搜索客户，项目，销售渠道...", "header.add": "添加新数据",
            
            "dash.title": "概览视图", "dash.desc": "我们品牌的每月报告和活跃咨询客户。",
            "dash.pipe": "管道总价值", "dash.pipe_sub": "比上个月增长15%",
            "dash.cli": "活跃客户", "dash.cli_val": "24 家公司", "dash.cli_sub": "没有变化",
            "dash.proj": "进行中的项目", "dash.proj_val": "8 个项目", "dash.proj_sub": "新增 +2 个项目",
            "dash.win": "赢单率", "dash.win_sub": "本季度上升 +5%",
            "dash.act": "最近活动", "dash.all": "查看全部",

            "pipe.title": "销售渠道", "pipe.desc": "跟踪和管理咨询服务过程中的潜在客户机会。",
            "pipe.f1": "所有服务", "pipe.f2": "咨询", "pipe.f3": "培训", "pipe.f4": "系统设置",
            "pipe.s1": "初步联系", "pipe.s2": "问题分析", "pipe.s3": "提案阶段", "pipe.s4": "谈判阶段", "pipe.s5": "成功关闭",

            "crm.title": "客户数据库", "crm.desc": "系统地管理关系，跟踪历史记录和维护客户数据。", "crm.exp": "导出 CSV",
            "crm.search": "搜索姓名，电子邮件...",
            "crm.t1": "公司 / 商店", "crm.t2": "主要联系人", "crm.t3": "使用的服务", "crm.t4": "状态", "crm.t5": "最后互动", "crm.t6": "动作",

            "serv.title": "我们的服务", "serv.desc": "配置和管理服务包，咨询课程和细节。",
            "serv.emp1": "尚未发布服务包", "serv.emp2": "在此处定义咨询范围，培训课程和系统建设流程。", "serv.add": "添加服务模板",

            "set.desc": "管理系统设置，首选项和您的帐户访问权限。", "set.acc": "您的帐户",

            "mod.title": "创建新销售记录", "mod.t1": "新销售机会（交易）", "mod.t2": "新客户列表",
            "mod.l1": "项目标题", "mod.l2": "价值（泰铢）", "mod.l3": "服务类别", "mod.l4": "初始阶段", "mod.btn": "保存并加入渠道"
        }
    };

    const langSelect = document.getElementById('lang-selector');
    
    // Function to apply translation
    function changeLanguage(lang) {
        if(!translations[lang]) return;
        
        // Translate text contents
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if(translations[lang][key]) {
                // If it contains icons, only replace text node (best effort for simple html)
                if(el.children.length === 0) {
                    el.textContent = translations[lang][key];
                } else if(el.tagName === 'SPAN' && el.classList.contains('link-name')) {
                     el.textContent = translations[lang][key];
                } else {
                     // For pure text elements
                     el.innerHTML = translations[lang][key];
                }
            }
        });

        // Translate placeholders
        document.querySelectorAll('[data-i18n-ph]').forEach(el => {
            const key = el.getAttribute('data-i18n-ph');
            if(translations[lang][key]) {
                el.setAttribute('placeholder', translations[lang][key]);
            }
        });
        
        // Deal with mixed icon/text specific cases nicely
        const btnAdd = document.querySelector('#btn-add-new span');
        if(btnAdd && translations[lang]['header.add']) btnAdd.textContent = translations[lang]['header.add'];
    }

    // Listener
    if(langSelect) {
        langSelect.addEventListener('change', (e) => {
            changeLanguage(e.target.value);
        });
    }

});
