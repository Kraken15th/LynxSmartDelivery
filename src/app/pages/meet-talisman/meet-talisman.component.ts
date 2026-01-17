import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { trigger, state, style, animate, transition, stagger, query, keyframes } from '@angular/animations';

// Interface for data nodes
interface DataNode {
    id: number;
    type: 'input' | 'output';
    icon: string;
    label: string;
    labelEn: string;
    description: string;
    angle: number; // Position angle in degrees
    delay: number; // Animation delay
}

@Component({
    selector: 'app-meet-talisman',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './meet-talisman.component.html',
    styleUrl: './meet-talisman.component.css',
    animations: [
        // Fade in animation for the entire page
        trigger('fadeIn', [
            transition(':enter', [
                style({ opacity: 0 }),
                animate('600ms ease-out', style({ opacity: 1 }))
            ])
        ]),

        // Pulse animation for the central logo
        trigger('pulse', [
            state('idle', style({ transform: 'scale(1)' })),
            state('pulse', style({ transform: 'scale(1.05)' })),
            transition('idle <=> pulse', animate('1500ms ease-in-out'))
        ]),

        // Sequential node appearance
        trigger('nodeAppear', [
            transition(':enter', [
                style({ opacity: 0, transform: 'scale(0.3) translateY(20px)' }),
                animate('600ms {{delay}}ms cubic-bezier(0.35, 0, 0.25, 1)',
                    style({ opacity: 1, transform: 'scale(1) translateY(0)' }))
            ], { params: { delay: 0 } })
        ]),

        // Line drawing animation
        trigger('drawLine', [
            transition(':enter', [
                style({ strokeDashoffset: '100%', opacity: 0 }),
                animate('800ms {{delay}}ms ease-out',
                    style({ strokeDashoffset: '0%', opacity: 1 }))
            ], { params: { delay: 0 } })
        ]),

        // Footer slide up animation
        trigger('slideUp', [
            transition(':enter', [
                style({ opacity: 0, transform: 'translateY(50px)' }),
                animate('800ms 1200ms ease-out',
                    style({ opacity: 1, transform: 'translateY(0)' }))
            ])
        ]),

        // Heading animation
        trigger('headingFade', [
            transition(':enter', [
                style({ opacity: 0, transform: 'translateY(-30px)' }),
                animate('700ms 200ms ease-out',
                    style({ opacity: 1, transform: 'translateY(0)' }))
            ])
        ]),

        // Hover expand animation for nodes
        trigger('nodeHover', [
            state('normal', style({ transform: 'scale(1)' })),
            state('hovered', style({ transform: 'scale(1.15)' })),
            transition('normal <=> hovered', animate('300ms ease-out'))
        ])
    ]
})
export class MeetTalismanComponent implements OnInit, OnDestroy {
    pulseState: 'idle' | 'pulse' = 'idle';
    private pulseInterval: any;
    hoveredNode: number | null = null;
    isMobile = false;

    // Data nodes configuration - 6 nodes distributed evenly (60° apart)
    dataNodes: DataNode[] = [
        // Input Nodes (Data Gathering) - Top arc
        {
            id: 1,
            type: 'input',
            icon: 'bi-graph-up-arrow',
            label: 'فحص معدلات النجاح',
            labelEn: 'Success Rates',
            description: 'تحليل أداء المندوبين وتتبع معدلات التسليم الناجحة',
            angle: -90, // Top center
            delay: 200
        },
        {
            id: 2,
            type: 'input',
            icon: 'bi-stopwatch',
            label: 'حساب وقت الدوران',
            labelEn: 'Turn Around Time',
            description: 'قياس سرعة الإنجاز وتحسين أوقات التوصيل',
            angle: -30, // Top right
            delay: 400
        },
        {
            id: 3,
            type: 'input',
            icon: 'bi-geo-alt-fill',
            label: 'فحص المواقع الدوري',
            labelEn: 'Location Checking',
            description: 'مراقبة المواقع في الوقت الفعلي لتحسين التوزيع',
            angle: 30, // Bottom right (closer to center-right)
            delay: 600
        },
        // Output Nodes (AI Actions) - Bottom arc
        {
            id: 4,
            type: 'output',
            icon: 'bi-lightbulb-fill',
            label: 'الاقتراح',
            labelEn: 'Suggests',
            description: 'يقترح أفضل المندوبين بناءً على البيانات المحللة',
            angle: 90, // Bottom center
            delay: 800
        },
        {
            id: 5,
            type: 'output',
            icon: 'bi-people-fill',
            label: 'التعيين',
            labelEn: 'Assigns',
            description: 'يعين المندوب الأمثل تلقائياً لكل طلب',
            angle: 150, // Bottom left
            delay: 1000
        },
        {
            id: 6,
            type: 'output',
            icon: 'bi-rocket-takeoff-fill',
            label: 'الإرسال',
            labelEn: 'Dispatches',
            description: 'يرسل الطلبات بأسرع وقت وأعلى كفاءة',
            angle: -150, // Top left (completing the hexagon)
            delay: 1200
        }
    ];

    constructor() {
        this.checkScreenSize();
    }

    ngOnInit(): void {
        // Start the pulse animation loop
        this.pulseInterval = setInterval(() => {
            this.pulseState = this.pulseState === 'idle' ? 'pulse' : 'idle';
        }, 1500);
    }

    ngOnDestroy(): void {
        if (this.pulseInterval) {
            clearInterval(this.pulseInterval);
        }
    }

    @HostListener('window:resize')
    onResize(): void {
        this.checkScreenSize();
    }

    private checkScreenSize(): void {
        this.isMobile = window.innerWidth < 1024;
    }

    onNodeHover(nodeId: number): void {
        this.hoveredNode = nodeId;
    }

    onNodeLeave(): void {
        this.hoveredNode = null;
    }

    // Calculate node position for orbital layout
    getNodePosition(node: DataNode): { x: number; y: number } {
        const radius = 220; // Distance from center - reduced for tighter fit
        const angleRad = (node.angle * Math.PI) / 180;
        return {
            x: Math.cos(angleRad) * radius,
            y: Math.sin(angleRad) * radius
        };
    }

    // Get SVG path for circuit-board style lines
    // Replace getLinePath with this cleaner logic
    getLinePath(node: DataNode): string {
        const pos = this.getNodePosition(node);

        // Logic: Draw from Center (0,0) -> Outward
        // We want a "elbow" joint style typical of circuit boards

        // Determine elbow points based on quadrant
        // We stop the line slightly short of the node (radius * 0.85) 
        // so it hides neatly behind the icon box (which is ~70px wide)
        const endX = pos.x;
        const endY = pos.y;

        // Circuit board style: 
        // 1. Move to Center
        // 2. Line to a "midpoint" 
        // 3. Elbow turn
        // 4. Line to End

        // Calculate a "knee" point for the bend
        // If the node is more horizontal, move X first, then Y.
        // If more vertical, move Y first, then X.

        if (Math.abs(pos.x) > Math.abs(pos.y)) {
            // Horizontal dominant (Left/Right nodes)
            // Move horizontal half way, then vertical, then horizontal rest
            const midX = pos.x * 0.5;
            return `M 0 0 L ${midX} 0 L ${midX} ${endY} L ${endX} ${endY}`;
        } else {
            // Vertical dominant (Top/Bottom nodes)
            // Move vertical half way, then horizontal, then vertical rest
            const midY = pos.y * 0.5;
            return `M 0 0 L 0 ${midY} L ${endX} ${midY} L ${endX} ${endY}`;
        }
    }
}




