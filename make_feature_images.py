import os
import numpy as np
import cv2
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon, Circle, Rectangle, Ellipse
import matplotlib.patheffects as path_effects

# Set output directory
OUTPUT_DIR = r"c:\Users\kasun\Projects\BSc Hons in Data Science\University Projects\ML Final\WebApp\BeanSense\Frontend\public\features"
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Helper function to create base figure with clean dark/studio design
def create_base_fig():
    fig, ax = plt.subplots(figsize=(7, 4.2), dpi=150)
    fig.patch.set_facecolor('#0F172A') # Dark slate studio background
    ax.set_facecolor('#0F172A')
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 60)
    ax.axis('off')
    return fig, ax

# Draw realistic bean contour
def get_bean_points(cx=50, cy=30, rx=32, ry=18):
    t = np.linspace(0, 2*np.pi, 200)
    # Parametric kidney bean curve
    x = cx + rx * np.cos(t)
    y = cy + ry * np.sin(t) * (1 - 0.15 * np.cos(t))
    return np.column_stack([x, y])

FEATURES_CONFIG = [
    {
        "id": "Area",
        "title": "Area (A) — Total Pixel Count",
        "formula": r"$A = \sum_{(x,y) \in \text{Bean}} 1$",
        "draw": "area"
    },
    {
        "id": "Perimeter",
        "title": "Perimeter (P) — Boundary Contour Length",
        "formula": r"$P = \oint_{\partial \Omega} ds$",
        "draw": "perimeter"
    },
    {
        "id": "MajorAxisLength",
        "title": "Major Axis Length (a)",
        "formula": r"$L_{\text{major}} = 2 \sqrt{\lambda_1}$",
        "draw": "major_axis"
    },
    {
        "id": "MinorAxisLength",
        "title": "Minor Axis Length (b)",
        "formula": r"$L_{\text{minor}} = 2 \sqrt{\lambda_2}$",
        "draw": "minor_axis"
    },
    {
        "id": "ConvexArea",
        "title": "Convex Area (A_convex)",
        "formula": r"$A_{\text{convex}} = \text{Area}(\text{ConvexHull})$",
        "draw": "convex_area"
    },
    {
        "id": "EquivDiameter",
        "title": "Equivalent Diameter (D_eq)",
        "formula": r"$D_{\text{eq}} = \sqrt{\frac{4 A}{\pi}}$",
        "draw": "equiv_diameter"
    },
    {
        "id": "AspectRatio",
        "title": "Aspect Ratio — Major / Minor Axis",
        "formula": r"$R_{\text{aspect}} = \frac{L_{\text{major}}}{L_{\text{minor}}}$",
        "draw": "aspect_ratio"
    },
    {
        "id": "Eccentricity",
        "title": "Eccentricity (e) — Elongation Index",
        "formula": r"$e = \sqrt{1 - (b/a)^2}$",
        "draw": "eccentricity"
    },
    {
        "id": "Extent",
        "title": "Extent — Bean Area / Box Area",
        "formula": r"$E = \frac{A}{\text{BoundingBoxArea}}$",
        "draw": "extent"
    },
    {
        "id": "Solidity",
        "title": "Solidity — Bean Area / Convex Area",
        "formula": r"$S = \frac{A}{A_{\text{convex}}}$",
        "draw": "solidity"
    },
    {
        "id": "roundness",
        "title": "Roundness (Circularity)",
        "formula": r"$R = \frac{4 \pi \cdot A}{P^2}$",
        "draw": "roundness"
    },
    {
        "id": "Compactness",
        "title": "Compactness — D_eq / Major Axis",
        "formula": r"$C = \frac{D_{\text{eq}}}{L_{\text{major}}}$",
        "draw": "compactness"
    },
    {
        "id": "ShapeFactor1",
        "title": "Shape Factor 1 — Major Axis / Area",
        "formula": r"$\text{SF}_1 = \frac{L_{\text{major}}}{A}$",
        "draw": "sf1"
    },
    {
        "id": "ShapeFactor2",
        "title": "Shape Factor 2 — Minor Axis / Area",
        "formula": r"$\text{SF}_2 = \frac{L_{\text{minor}}}{A}$",
        "draw": "sf2"
    },
    {
        "id": "ShapeFactor3",
        "title": "Shape Factor 3 — Area / Ellipse Area",
        "formula": r"$\text{SF}_3 = \frac{A}{\frac{\pi}{4} a b}$",
        "draw": "sf3"
    },
    {
        "id": "ShapeFactor4",
        "title": "Shape Factor 4 — Area / (Major × Minor)",
        "formula": r"$\text{SF}_4 = \frac{A}{a \cdot b}$",
        "draw": "sf4"
    },
]

print("Generating 16 feature images...")

for cfg in FEATURES_CONFIG:
    fig, ax = create_base_fig()
    pts = get_bean_points(cx=50, cy=28, rx=34, ry=19)
    
    mode = cfg["draw"]
    
    # Base bean polygon background
    bean_poly = Polygon(pts, closed=True, facecolor='#1E293B', edgecolor='#475569', linewidth=2)
    ax.add_patch(bean_poly)
    
    if mode == "area":
        # Filled glowing emerald mesh
        fill_poly = Polygon(pts, closed=True, facecolor='#10B981', alpha=0.45, edgecolor='#10B981', linewidth=3)
        ax.add_patch(fill_poly)
        # Grid lines inside
        for gx in range(20, 85, 4):
            ax.axvline(gx, color='#059669', alpha=0.25, linestyle=':')
        for gy in range(12, 48, 4):
            ax.axhline(gy, color='#059669', alpha=0.25, linestyle=':')
        ax.text(50, 28, "Pixel Count (A)", color='#ECFDF5', fontsize=14, fontweight='bold', ha='center', va='center')
        
    elif mode == "perimeter":
        # Neon cyan boundary
        peri_poly = Polygon(pts, closed=True, facecolor='none', edgecolor='#06B6D4', linewidth=4, linestyle='--')
        ax.add_patch(peri_poly)
        ax.text(50, 28, "Contour Arc Length (P)", color='#CFFAFE', fontsize=13, fontweight='bold', ha='center', va='center')
        
    elif mode == "major_axis":
        # Glowing red major axis line
        ax.plot([16, 84], [28, 28], color='#F43F5E', linewidth=4, zorder=5)
        ax.scatter([16, 84], [28, 28], color='#F43F5E', s=80, zorder=6)
        ax.text(50, 34, "Major Axis Length (a)", color='#FFE4E6', fontsize=13, fontweight='bold', ha='center', va='center')
        
    elif mode == "minor_axis":
        # Glowing blue minor axis line
        ax.plot([50, 50], [9, 47], color='#3B82F6', linewidth=4, zorder=5)
        ax.scatter([50, 50], [9, 47], color='#3B82F6', s=80, zorder=6)
        ax.text(66, 28, "Minor Axis (b)", color='#DBEAFE', fontsize=13, fontweight='bold', ha='left', va='center')
        
    elif mode == "convex_area":
        # Convex hull polygon wrapping bean
        hull_pts = np.array([[16, 28], [25, 46], [75, 46], [84, 28], [75, 10], [25, 10]])
        hull_poly = Polygon(hull_pts, closed=True, facecolor='#F59E0B', alpha=0.35, edgecolor='#F59E0B', linewidth=3, linestyle='--')
        ax.add_patch(hull_poly)
        ax.text(50, 28, "Convex Hull Enclosure", color='#FEF3C7', fontsize=13, fontweight='bold', ha='center', va='center')
        
    elif mode == "equiv_diameter":
        # Bean + Circle side by side
        ax.clear()
        ax.set_facecolor('#0F172A')
        ax.set_xlim(0, 100)
        ax.set_ylim(0, 60)
        ax.axis('off')
        
        pts_left = get_bean_points(cx=30, cy=28, rx=22, ry=14)
        ax.add_patch(Polygon(pts_left, closed=True, facecolor='#3B82F6', alpha=0.5, edgecolor='#3B82F6', linewidth=2))
        ax.text(30, 28, "Bean Area (A)", color='#FFFFFF', fontsize=10, ha='center', va='center')
        
        circle = Circle((75, 28), radius=18, facecolor='#10B981', alpha=0.5, edgecolor='#10B981', linewidth=2.5)
        ax.add_patch(circle)
        ax.plot([57, 93], [28, 28], color='#FFFFFF', strokeWidth=2, linestyle='--')
        ax.text(75, 28, "D_eq", color='#FFFFFF', fontsize=12, fontweight='bold', ha='center', va='center')
        
    elif mode == "aspect_ratio":
        ax.plot([16, 84], [28, 28], color='#F43F5E', linewidth=3.5)
        ax.plot([50, 50], [9, 47], color='#3B82F6', linewidth=3.5)
        ax.text(50, 40, "Aspect Ratio = Major (a) / Minor (b)", color='#F8FAFC', fontsize=12, fontweight='bold', ha='center', va='center')
        
    elif mode == "eccentricity":
        ax.clear()
        ax.set_facecolor('#0F172A')
        ax.set_xlim(0, 100)
        ax.set_ylim(0, 60)
        ax.axis('off')
        
        # Circle e=0
        ax.add_patch(Circle((25, 28), 16, facecolor='none', edgecolor='#94A3B8', linewidth=2, linestyle='--'))
        ax.text(25, 28, "e = 0\n(Circle)", color='#94A3B8', fontsize=10, ha='center', va='center')
        
        # Elongated Ellipse e->1
        ax.add_patch(Ellipse((72, 28), width=48, height=18, facecolor='#10B981', alpha=0.4, edgecolor='#10B981', linewidth=2.5))
        ax.scatter([58, 86], [28, 28], color='#F59E0B', s=50, zorder=6)
        ax.text(72, 28, "e -> 1 (Elongated)", color='#ECFDF5', fontsize=11, fontweight='bold', ha='center', va='center')
        
    elif mode == "extent":
        rect = Rectangle((16, 9), 68, 38, facecolor='#3B82F6', alpha=0.2, edgecolor='#3B82F6', linewidth=2.5, linestyle='--')
        ax.add_patch(rect)
        ax.add_patch(Polygon(pts, closed=True, facecolor='#10B981', alpha=0.5, edgecolor='#10B981', linewidth=2))
        ax.text(50, 28, "Extent = Area / Box Area", color='#F8FAFC', fontsize=12, fontweight='bold', ha='center', va='center')
        
    elif mode == "solidity":
        hull_pts = np.array([[16, 28], [25, 46], [75, 46], [84, 28], [75, 10], [25, 10]])
        ax.add_patch(Polygon(hull_pts, closed=True, facecolor='#F43F5E', alpha=0.25, edgecolor='#F43F5E', linewidth=2, linestyle='--'))
        ax.add_patch(Polygon(pts, closed=True, facecolor='#10B981', alpha=0.6, edgecolor='#10B981', linewidth=2))
        ax.text(50, 28, "Solidity = Bean Area / Convex Area", color='#FFFFFF', fontsize=11, fontweight='bold', ha='center', va='center')
        
    elif mode == "roundness":
        ax.add_patch(Polygon(pts, closed=True, facecolor='#10B981', alpha=0.5, edgecolor='#10B981', linewidth=3))
        ax.add_patch(Circle((50, 28), radius=20, facecolor='none', edgecolor='#F59E0B', linewidth=2, linestyle='--'))
        ax.text(50, 28, "Roundness = (4π × Area) / P²", color='#FFFFFF', fontsize=12, fontweight='bold', ha='center', va='center')
        
    elif mode == "compactness":
        ax.plot([16, 84], [28, 28], color='#F43F5E', linewidth=3.5)
        ax.add_patch(Circle((50, 28), radius=19, facecolor='none', edgecolor='#06B6D4', linewidth=2.5, linestyle='--'))
        ax.text(50, 36, "Compactness = D_eq / Major Axis", color='#FFFFFF', fontsize=11, fontweight='bold', ha='center', va='center')
        
    elif mode == "sf1":
        ax.plot([16, 84], [28, 28], color='#F43F5E', linewidth=3.5)
        ax.add_patch(Polygon(pts, closed=True, facecolor='#10B981', alpha=0.35, edgecolor='#10B981', linewidth=1.5))
        ax.text(50, 34, "Shape Factor 1 = Major Axis / Area", color='#FFFFFF', fontsize=11, fontweight='bold', ha='center', va='center')
        
    elif mode == "sf2":
        ax.plot([50, 50], [9, 47], color='#3B82F6', linewidth=3.5)
        ax.add_patch(Polygon(pts, closed=True, facecolor='#10B981', alpha=0.35, edgecolor='#10B981', linewidth=1.5))
        ax.text(50, 28, "SF2 = Minor Axis / Area", color='#FFFFFF', fontsize=11, fontweight='bold', ha='center', va='center')
        
    elif mode == "sf3":
        ax.add_patch(Ellipse((50, 28), width=68, height=38, facecolor='#F59E0B', alpha=0.3, edgecolor='#F59E0B', linewidth=2.5, linestyle='--'))
        ax.add_patch(Polygon(pts, closed=True, facecolor='#10B981', alpha=0.5, edgecolor='#10B981', linewidth=2))
        ax.text(50, 28, "SF3 = Area / Ellipse Area", color='#FFFFFF', fontsize=11, fontweight='bold', ha='center', va='center')
        
    elif mode == "sf4":
        rect = Rectangle((16, 9), 68, 38, facecolor='#A855F7', alpha=0.25, edgecolor='#A855F7', linewidth=2.5, linestyle='--')
        ax.add_patch(rect)
        ax.add_patch(Polygon(pts, closed=True, facecolor='#10B981', alpha=0.5, edgecolor='#10B981', linewidth=2))
        ax.text(50, 28, "SF4 = Area / (Major × Minor)", color='#FFFFFF', fontsize=11, fontweight='bold', ha='center', va='center')

    # Top title and formula overlay
    ax.text(50, 55, cfg["title"], color='#F8FAFC', fontsize=13, fontweight='bold', ha='center', va='center')
    
    # Save figure
    out_path = os.path.join(OUTPUT_DIR, f"feature_{cfg['id']}.png")
    plt.tight_layout()
    plt.savefig(out_path, facecolor=fig.get_facecolor(), edgecolor='none', bbox_inches='tight', pad_inches=0.1)
    plt.close(fig)
    print(f"Saved: {out_path}")

print("All 16 feature images successfully generated!")
