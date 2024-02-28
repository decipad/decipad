import { ReplicateModels } from '@decipad/shared-config';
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

const placeholders = {
  giphy: `Search gifs...`,
  unsplash: `Search images...`,
  replicate: 'Generate with AI...',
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

  const handleSearchSubmit = async (
    e: React.FormEvent<HTMLFormElement>,
    selectedDropdownValue = ''
  ) => {
    e.preventDefault();

    const apiEndpoints = {
      giphy: `/api/image/gif`,
      unsplash: `/api/image/stock`,
      replicate: '/api/image/generate',
    };

    const url = apiEndpoints[apiSource];

    try {
      const response = await axios.post(url, {
        prompt: searchTerm,
        fn: selectedDropdownValue, // only for replicate
      });
      setImageUrls(response.data.images);
      setErr('');
    } catch (error) {
      setImageUrls([]);
      setErr('Failed to fetch images. Please try again.');
      console.error('Error fetching images: ', error);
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
        label={apiSource === 'replicate' ? 'Generate' : 'Search'}
        dropdownChoices={
          apiSource === 'replicate' ? ReplicateModels : undefined
        }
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
