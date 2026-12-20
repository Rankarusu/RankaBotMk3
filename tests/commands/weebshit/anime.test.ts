/* eslint-disable @typescript-eslint/dot-notation */
import { AnimeCommand } from '../../../src/commands';
import {
  AniListScheduleDay,
  AniListSearchItem,
  AnimeNotFoundWarning,
  APICommunicationError,
  MediaFormat,
  MediaSeason,
  MediaType,
} from '../../../src/models';

import { PaginationEmbed } from '../../../src/models/pagination/pagination-embed';
import { aniList } from '../../../src/services/anilist';
import { CommandTestHelper } from '../helper';

const scheduleInput = [{ name: 'schedule', type: 1, options: [] }];
const validSearchInput = [
  {
    name: 'search',
    type: 1,
    options: [{ name: 'title', type: 3, value: 'overlord' }],
  },
];
const invalidSearchInput = [
  {
    name: 'search',
    type: 1,
    options: [{ name: 'title', type: 3, value: 'not_an_actual_anime' }],
  },
];

const createSearchItem = (): AniListSearchItem => ({
  idMal: 1,
  title: { native: 'オーバーロード', romaji: 'Overlord', english: 'Overlord' },
  type: MediaType.ANIME,
  format: MediaFormat.TV,
  description: 'A description',
  siteUrl: 'https://anilist.co/anime/1',
  genres: ['Action', 'Fantasy'],
  season: MediaSeason.FALL,
  seasonYear: 2015,
  averageScore: 80,
  meanScore: 80,
  coverImage: { medium: 'https://example.com/cover.png' },
});

const createScheduleDay = (): AniListScheduleDay => ({
  day: 0,
  airing: [
    {
      episode: 1,
      airingAt: 0,
      media: {
        title: { romaji: 'Overlord' },
        type: MediaType.ANIME,
        countryOfOrigin: 'JP',
        format: MediaFormat.TV,
      },
    },
  ],
});

describe('Anime', () => {
  const helper = new CommandTestHelper(new AnimeCommand());
  PaginationEmbed.prototype.start = jest.fn();

  beforeEach(() => {
    helper.resetInput();
    jest.restoreAllMocks();
  });

  describe('search', () => {
    it('should issue a warning if no anime was found', async () => {
      helper.setInput(invalidSearchInput);
      jest.spyOn(aniList, 'searchMedia').mockResolvedValueOnce(undefined);

      await helper.executeWithError(
        new AnimeNotFoundWarning('not_an_actual_anime')
      );
    });

    it('should throw an error if api-call fails', async () => {
      helper.setInput(validSearchInput);

      jest
        .spyOn(aniList, 'searchMedia')
        .mockRejectedValueOnce(new Error());

      await helper.executeWithError(new APICommunicationError());
    });

    it('should not throw an error on valid input', async () => {
      helper.setInput(validSearchInput);
      jest
        .spyOn(aniList, 'searchMedia')
        .mockResolvedValueOnce(createSearchItem());

      await helper.executeWithoutError();
    });

    it('should call InteractionUtils.send on valid input', async () => {
      helper.setInput(validSearchInput);
      jest
        .spyOn(aniList, 'searchMedia')
        .mockResolvedValueOnce(createSearchItem());

      await helper.executeInstance();
      helper.expectSend();
    });
  });

  describe('schedule', () => {
    it('should call paginationEmbed.start', async () => {
      helper.setInput(scheduleInput);
      jest
        .spyOn(aniList, 'getSchedule')
        .mockReturnValueOnce([createScheduleDay()]);

      await helper.executeInstance();
      expect(PaginationEmbed.prototype.start).toHaveBeenCalled();
    });

    it('should not throw an error', async () => {
      helper.setInput(scheduleInput);
      jest
        .spyOn(aniList, 'getSchedule')
        .mockReturnValueOnce([createScheduleDay()]);

      await helper.executeWithoutError();
    });
  });
});
