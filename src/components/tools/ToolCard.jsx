import { Link } from 'react-router-dom';
import { formatPricePerDay } from '../../utils/formatCurrency';
import { Badge } from '../common';
import { TOOL_STATUS_LABELS } from '../../utils/constants';

const ToolCard = ({ tool, onWishlistToggle, isWishlisted }) => {
  const image = tool.images?.[0];
  const statusInfo = TOOL_STATUS_LABELS[tool.status] || TOOL_STATUS_LABELS.active;

  return (
    <div
      className="card animate-fadein"
      style={{
        overflow: 'hidden',
        transition: 'box-shadow 0.2s, transform 0.2s',
        cursor: 'pointer',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = '0 8px 20px rgb(0 0 0 / 0.12)';
        e.currentTarget.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = '';
        e.currentTarget.style.transform = '';
      }}
    >
      {/* Image */}
      <Link to={`/tools/${tool._id}`} style={{ display: 'block', position: 'relative' }}>
        {image ? (
          <img
            src={image}
            alt={tool.name}
            style={{ width: '100%', height: 160, objectFit: 'cover', display: 'block' }}
          />
        ) : (
          <div
            className="img-placeholder"
            style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <span style={{ fontSize: 32 }}>🔧</span>
          </div>
        )}
        {/* Status badge overlay */}
        <div style={{ position: 'absolute', top: 10, left: 10 }}>
          <Badge variant={statusInfo.cls.replace('badge-', '')}>
            {statusInfo.label}
          </Badge>
        </div>
        {/* Wishlist button */}
        {onWishlistToggle && (
          <button
            onClick={e => { e.preventDefault(); e.stopPropagation(); onWishlistToggle(tool._id); }}
            style={{
              position: 'absolute', top: 8, right: 8,
              background: '#fff', border: 'none', borderRadius: '50%',
              width: 32, height: 32, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 1px 4px rgb(0 0 0 / 0.15)',
              fontSize: 16,
            }}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >{isWishlisted ? '❤️' : '🤍'}</button>
        )}
      </Link>

      {/* Body */}
      <div style={{ padding: '12px 14px' }}>
        {/* Category + rating row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <span style={{
            fontSize: 11, fontWeight: 600, color: '#2563eb',
            background: '#dbeafe', padding: '2px 8px', borderRadius: 99,
          }}>{tool.category?.name || 'Tool'}</span>
          <span style={{ fontSize: 12, color: '#64748b' }}>
            ★ {tool.avgRating ? tool.avgRating.toFixed(1) : 'New'}
          </span>
        </div>

        {/* Name */}
        <Link to={`/tools/${tool._id}`} style={{ textDecoration: 'none' }}>
          <h3 style={{
            fontSize: 14, fontWeight: 600, color: '#0f172a',
            margin: '0 0 4px', lineHeight: 1.3,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>{tool.name}</h3>
        </Link>

        {/* Location */}
        <p style={{ fontSize: 12, color: '#94a3b8', margin: '0 0 10px' }}>
          📍 {tool.location?.city || 'Unknown location'}
        </p>

        {/* Price */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>
            {formatPricePerDay(tool.pricePerDay)}
          </span>
          <Link to={`/tools/${tool._id}`} className="btn btn-primary btn-sm">Book</Link>
        </div>
      </div>
    </div>
  );
};

export default ToolCard;
