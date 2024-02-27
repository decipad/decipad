import { css } from '@emotion/react';
import axios from 'axios';
import { useState } from 'react';
import ImageDisplay from './ImageDisplay';
import SearchForm from './SearchForm';

type ApiSource = 'giphy' | 'unsplash' | 'replicate';

type ImageSearchProps = {
  insertFromPreview: (url: string, type: 'api' | 'ai') => void;
  apiSource: ApiSource;
  apiKey?: string;
};

interface GiphyImage {
  images: {
    fixed_height: {
      url: string;
    };
  };
}

interface UnsplashImage {
  urls: {
    small: string;
  };
}

const placeholders = {
  giphy: `Search gifs...`,
  unsplash: `Search images...`,
  replicate: 'Generate images...',
};

export const ImageSearch = ({
  insertFromPreview,
  apiSource,
  apiKey,
}: ImageSearchProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [imageUrls, setImageUrls] = useState([]);
  const [err, setErr] = useState('');

  const handleSearchChange = (src: string) => {
    setSearchTerm(src);
  };

  const handleSearchSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const apiEndpoints = {
      giphy: `https://api.giphy.com/v1/gifs/search?api_key=${apiKey}&q=${searchTerm}&limit=50`,
      unsplash: `https://api.unsplash.com/search/photos?client_id=${apiKey}&query=${searchTerm}&per_page=50`,
      replicate: 'https://api.replicate.com/v1/predictions',
    };

    const url = apiEndpoints[apiSource];

    if (apiSource === 'replicate') {
      try {
        const response = await axios.post(
          url,
          {
            width: 256,
            height: 256,
            prompt: searchTerm,
            refine: 'expert_ensemble_refiner',
            scheduler: 'K_EULER',
            lora_scale: 0.6,
            num_outputs: 4,
            guidance_scale: 7.5,
            apply_watermark: false,
            high_noise_frac: 0.8,
            negative_prompt: '',
            prompt_strength: 0.8,
            num_inference_steps: 25,
          },
          {
            headers: {
              Authorization: `Token ${apiKey}`,
              'Content-Type': 'application/json',
            },
          }
        );
        // Adjust this line based on Replicate's actual response structure
        const imageUrl = response.data.image_url; // Adjust based on actual response
        console.log(response.data);
        setImageUrls([]);
        setErr('');
      } catch (error) {
        setImageUrls([]);
        setErr('Failed to fetch images from Replicate. Please try again.');
        console.error('Error fetching images from Replicate: ', error);
      }
    } else {
      try {
        const response = await axios.get(url);

        const images =
          apiSource === 'giphy'
            ? response.data.data.map(
                (img: GiphyImage) => img.images.fixed_height.url
              )
            : response.data.results.map((img: UnsplashImage) => img.urls.small);

        setImageUrls(images);
        setErr('');
      } catch (error) {
        setImageUrls([]);
        setErr('Failed to fetch images. Please try again.');
        console.error('Error fetching images: ', error);
      }
    }
  };

  return !apiKey ? (
    <p>
      There was a problem on our side. Please report it to our support staff
    </p>
  ) : (
    <>
      <SearchForm
        searchTerm={searchTerm}
        placeholder={placeholders[apiSource]}
        onSearchChange={handleSearchChange}
        onSearchSubmit={handleSearchSubmit}
      />
      {imageUrls.length > 0 && (
        <div css={galleryStyle}>
          {imageUrls.map((url, index) => (
            <ImageDisplay
              insertFromPreview={insertFromPreview}
              key={index}
              src={url}
              alt={'Image from API'}
            />
          ))}
        </div>
      )}
      {err && <p>{err}</p>}
    </>
  );
};

const galleryStyle = css`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 10px;
  padding: 10px;
`;
