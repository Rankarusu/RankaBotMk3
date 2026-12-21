/* eslint-disable @typescript-eslint/dot-notation */
import { LewdsCommand } from '../../../src/commands';
import { NoLewdsAvailableWarning, RedditPost } from '../../../src/models';
import { lewds } from '../../../src/services';
import { InteractionUtils } from '../../../src/utils';
import { CommandTestHelper } from '../helper';

const input = [{ name: 'amount', type: 10, value: 10 }];

const createLewds = (count: number): RedditPost[] =>
  Array.from(
    { length: count },
    (_, index) =>
      ({
        id: `post-${index}`,
        subreddit: 'testsubreddit',
        title: `Lewd ${index}`,
        url: 'https://example.com/image.png',
        permalink: `/r/testsubreddit/comments/post-${index}`,
      } as RedditPost)
  );

describe('Lewds', () => {
  const helper = new CommandTestHelper(new LewdsCommand());

  beforeEach(() => {
    helper.resetInput();
    jest.restoreAllMocks();
  });

  it('should issue a warning if no more lewds are available', async () => {
    helper.setInput(input);
    jest.spyOn(lewds, 'getLewdsFromStash').mockImplementationOnce(() => []);

    await helper.executeWithError(new NoLewdsAvailableWarning());
  });

  it('should not throw an error on valid input', async () => {
    helper.setInput(input);
    jest.spyOn(lewds, 'getLewdsFromStash').mockReturnValue(createLewds(10));

    await helper.executeWithoutError();
  });

  it('should call InteractionUtils.send on valid input', async () => {
    helper.setInput(input);
    jest.spyOn(lewds, 'getLewdsFromStash').mockReturnValue(createLewds(10));

    await helper.executeInstance();
    helper.expectSend();
  });

  it('should group messages and send them in chunks', async () => {
    helper.setInput(input);
    jest.spyOn(lewds, 'getLewdsFromStash').mockReturnValue(createLewds(10));

    await helper.executeInstance();
    expect(InteractionUtils.send).toHaveBeenCalledTimes(
      Math.ceil((input[0].value as number) / 5)
    );
  });
});
