from flask import jsonify

def success_response(data, message="Success", status_code=200):
    """Return success response"""
    return jsonify({
        'success': True,
        'message': message,
        'data': data
    }), status_code

def error_response(message, status_code=400, error_code=None):
    """Return error response"""
    return jsonify({
        'success': False,
        'error': message,
        'error_code': error_code
    }), status_code

def paginated_response(items, total, page, page_size, message="Success"):
    """Return paginated response"""
    return jsonify({
        'success': True,
        'message': message,
        'data': items,
        'pagination': {
            'total': total,
            'page': page,
            'page_size': page_size,
            'total_pages': (total + page_size - 1) // page_size
        }
    }), 200
