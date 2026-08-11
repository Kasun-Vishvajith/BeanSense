"""
image_processor.py
OpenCV-based image processing module for BeanSense.
Extracts the 6 primary raw morphological measurements (Area, Perimeter, MajorAxisLength, 
MinorAxisLength, ConvexArea, BoundingBoxArea) directly from uploaded bean images.
"""

import cv2
import numpy as np


def extract_raw_measurements_from_bytes(image_bytes: bytes) -> dict:
    """
    Decodes an image from raw bytes and extracts the 6 primary raw morphological measurements.
    
    Returns:
        dict: {
            "Area": float,
            "Perimeter": float,
            "MajorAxisLength": float,
            "MinorAxisLength": float,
            "ConvexArea": float,
            "BoundingBoxArea": float
        }
    """
    np_arr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
    
    if img is None:
        raise ValueError("Invalid or corrupted image file. Unable to decode image.")
        
    # Convert to grayscale & blur to reduce high-frequency noise
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)
    
    # Auto-detect background brightness (bright vs dark background)
    mean_val = np.mean(blurred)
    if mean_val > 127:
        # Bright background (e.g. white paper/table) -> bean is dark
        _, thresh = cv2.threshold(blurred, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
    else:
        # Dark background -> bean is bright
        _, thresh = cv2.threshold(blurred, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        
    # Morphological opening to clean small noise artifacts
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    thresh = cv2.morphologyEx(thresh, cv2.MORPH_OPEN, kernel)
    
    # Find contours
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    # Filter out small noise contours
    valid_contours = [c for c in contours if cv2.contourArea(c) >= 300]
    
    if not valid_contours:
        raise ValueError(
            "No bean detected in the image. Please ensure the bean is clearly visible "
            "on a contrasting background."
        )
        
    # Pick the largest contour (the bean)
    bean_contour = max(valid_contours, key=cv2.contourArea)
    
    # 1. Area & Perimeter
    area = float(cv2.contourArea(bean_contour))
    perimeter = float(cv2.arcLength(bean_contour, True))
    
    # 2. Convex Area
    hull = cv2.convexHull(bean_contour)
    convex_area = float(cv2.contourArea(hull))
    
    # 3. Bounding Box Area
    x, y, w, h = cv2.boundingRect(bean_contour)
    bounding_box_area = float(w * h)
    
    # 4. Major & Minor Axis Lengths (via Fitted Ellipse)
    if len(bean_contour) >= 5:
        try:
            (center), (d1, d2), angle = cv2.fitEllipse(bean_contour)
            major_axis = float(max(d1, d2))
            minor_axis = float(min(d1, d2))
        except Exception:
            major_axis = float(max(w, h))
            minor_axis = float(min(w, h))
    else:
        major_axis = float(max(w, h))
        minor_axis = float(min(w, h))
        
    return {
        "Area": round(area, 2),
        "Perimeter": round(perimeter, 2),
        "MajorAxisLength": round(major_axis, 2),
        "MinorAxisLength": round(minor_axis, 2),
        "ConvexArea": round(convex_area, 2),
        "BoundingBoxArea": round(bounding_box_area, 2)
    }
