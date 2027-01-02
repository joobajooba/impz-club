import ComingSoon from './ComingSoon.jsx';
import newsBanner from '../assets/news_banner.webp';
import './News.css';

// The banner picture, then "Coming soon!" until there is news to show.
export default function News() {
  return (
    <div className="news-page">
      <img className="news-page__banner" src={newsBanner} width="2048" height="768"
        alt="A green imp speaking at a podium in front of reporters and cameras" />
      <ComingSoon title="News" />
    </div>
  );
}
